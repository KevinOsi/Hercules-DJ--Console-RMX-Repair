/**
 * Hercules DJ Console RMX - custom Mixxx mapping (written for Mixxx 2.5)
 * https://github.com/KevinOsi/Hercules-DJ--Console-RMX-Repair
 * SPDX-License-Identifier: MIT
 *
 * Everything (inputs AND LED feedback) is handled here; the XML only routes
 * MIDI messages to these functions.
 *
 * DECK SHIFT = hold the deck's STOP (■) button.
 *   - Tap STOP on its own   -> stop: pause and jump back to the cue point
 *   - Hold STOP + something -> the "shift" function listed below (STOP won't stop)
 *
 * Per deck                 normal                        STOP held (shift)
 * ----------------------   ---------------------------   -------------------------
 * Play                     play / pause                  reverse roll (censor)
 * Cue                      cue (Mixxx cue mode)          jump to track start
 * Keypad 1-3               hotcue 1-3 (set / jump)       delete hotcue 1-3
 * Keypad 4                 loop in                       halve loop
 * Keypad 5                 loop out                      double loop
 * Keypad 6                 loop on/off (reloop)          4-beat auto loop
 * |<< / >>|                rewind / fast forward         beatjump back / forward
 * Sync                     tap: sync once / turn sync off;  hold 0.5s: sync lock
 *                                                        tap tempo
 * Beat Lock                keylock on/off                match key to other deck
 * Pitch Reset              pitch back to 0%              cycle pitch range 6/8/10/16/24/50%
 * Kill (x3)                kill high / mid / low         -
 * Load Deck A/B            load selected track           eject track
 * Source 1/2               passthrough (vinyl/line in)   -
 * Cue Select               headphone cue (PFL)           -
 * Bass knob                bass EQ                       filter (quick effect)
 * Jog wheel                nudge / seek                  fast seek
 *
 * Centre section: Scratch toggles scratch mode for the jog wheels.
 * Up/Down move through the library (hold Up or Down and turn a jog wheel to scroll
 * fast). Left/Right move focus between the sidebar and the track list.
 * Mic On/Off toggles Mixxx's microphone talkover.
 *
 * LEDs: every button with a matching Mixxx state lights up to show it.
 * Play blinks when a track is near its end.
 */

var RMX = {};

// ----------------------------------------------------------------- settings
// First-generation RMX firmware (1.0.6.31) centers its faders/knobs at 0x40
// instead of 0x3F. Set this to true if pitch 0% isn't exactly 0 at the detent.
RMX.firstGenerationFirmware = false;
// Print every incoming message to the Mixxx log (handy for finding buttons).
RMX.debug = false;
// Scratch settings (jog wheel ticks per revolution, virtual record speed).
RMX.scratchTicks = 128;
RMX.scratchRPM = 45;
RMX.scratchAlpha = 1.0 / 8;
RMX.scratchBeta = RMX.scratchAlpha / 32;
RMX.pitchRanges = [0.06, 0.08, 0.10, 0.16, 0.24, 0.50];

// ------------------------------------------------------------ hardware map
RMX.MAIN = "[Master]";
RMX.CENTER = RMX.firstGenerationFirmware ? 0x40 : 0x3F;

RMX.global = {scratch: 0x29, up: 0x2A, down: 0x2B, left: 0x2C, right: 0x2D, mic: 0x2E};

RMX.decks = {
    "[Channel1]": {
        num: 1,
        ids: {
            keypad: [0x01, 0x02, 0x03, 0x04, 0x05, 0x06],
            sync: 0x07, beatlock: 0x08, prev: 0x09, next: 0x0A, play: 0x0B, cue: 0x0C,
            stop: 0x0D, killHigh: 0x0E, killMid: 0x0F, killLow: 0x10, pitchReset: 0x11,
            load: 0x12, source: 0x13, cueSelect: 0x14,
        },
    },
    "[Channel2]": {
        num: 2,
        ids: {
            keypad: [0x19, 0x1A, 0x1B, 0x1C, 0x1D, 0x1E],
            sync: 0x1F, beatlock: 0x15, prev: 0x21, next: 0x22, play: 0x23, cue: 0x24,
            stop: 0x25, killHigh: 0x26, killMid: 0x27, killLow: 0x28, pitchReset: 0x20,
            load: 0x16, source: 0x17, cueSelect: 0x18,
        },
    },
};

RMX.scratchMode = false;
RMX.upHeld = false;
RMX.downHeld = false;
RMX.connections = [];

// ----------------------------------------------------------------- helpers
RMX.led = function(id, on) {
    midi.sendShortMsg(0xB0, id, on ? 0x7F : 0x00);
};

RMX.log = function(name, control, value, group) {
    if (RMX.debug) {
        console.log("RMX " + name + " " + group + " cc=0x" + control.toString(16) + " value=0x" + value.toString(16));
    }
};

// Knob/fader 0..127 -> 0..1 with the hardware centre landing exactly on 0.5.
RMX.knob = function(value) {
    var c = RMX.CENTER;
    if (value <= c) {
        return 0.5 * value / c;
    }
    return Math.min(1, 0.5 + 0.5 * (value - c) / (0x7F - c));
};

// Knob -> EQ gain 0..1..4 (centre = 1, unity).
RMX.eqValue = function(value) {
    var k = RMX.knob(value);
    return k <= 0.5 ? k * 2 : 1 + (k - 0.5) * 6;
};

RMX.eqGroup = function(group) {
    return "[EqualizerRack1_" + group + "_Effect1]";
};

RMX.quickFxGroup = function(group) {
    return "[QuickEffectRack1_" + group + "]";
};

RMX.toggle = function(group, key) {
    engine.setValue(group, key, engine.getValue(group, key) ? 0 : 1);
};

// Returns true (and remembers it was used) when the deck's STOP-shift is held.
RMX.shifted = function(d) {
    if (d.shift) {
        d.shiftUsed = true;
        return true;
    }
    return false;
};

// Momentary button: picks the control on press, releases that same control
// on release (so letting go of STOP first can't leave something stuck on).
RMX.momentary = function(d, control, value, group, key) {
    if (value) {
        d.held[control] = key;
        engine.setValue(group, key, 1);
    } else if (d.held[control]) {
        engine.setValue(group, d.held[control], 0);
        delete d.held[control];
    }
};

// ------------------------------------------------------------ deck buttons
RMX.play = function(channel, control, value, status, group) {
    RMX.log("play", control, value, group);
    var d = RMX.decks[group];
    if (value) {
        if (RMX.shifted(d)) {
            RMX.momentary(d, control, value, group, "reverseroll");
        } else {
            RMX.toggle(group, "play");
        }
    } else {
        RMX.momentary(d, control, value, group, null);
    }
};

RMX.cue = function(channel, control, value, status, group) {
    RMX.log("cue", control, value, group);
    var d = RMX.decks[group];
    if (value) {
        RMX.momentary(d, control, value, group, RMX.shifted(d) ? "start" : "cue_default");
    } else {
        RMX.momentary(d, control, value, group, null);
    }
};

RMX.stop = function(channel, control, value, status, group) {
    RMX.log("stop", control, value, group);
    var d = RMX.decks[group];
    if (value) {
        d.shift = true;
        d.shiftUsed = false;
        RMX.led(d.ids.stop, true);
    } else {
        d.shift = false;
        RMX.led(d.ids.stop, false);
        if (!d.shiftUsed) {
            engine.setValue(group, "cue_gotoandstop", 1);
            engine.setValue(group, "cue_gotoandstop", 0);
        }
    }
};

RMX.keypad = function(channel, control, value, status, group) {
    RMX.log("keypad", control, value, group);
    var d = RMX.decks[group];
    var n = d.ids.keypad.indexOf(control) + 1;
    if (!value) {
        RMX.momentary(d, control, value, group, null);
        return;
    }
    var shift = RMX.shifted(d);
    var key;
    if (n <= 3) {
        key = "hotcue_" + n + (shift ? "_clear" : "_activate");
    } else if (n === 4) {
        key = shift ? "loop_halve" : "loop_in";
    } else if (n === 5) {
        key = shift ? "loop_double" : "loop_out";
    } else {
        key = shift ? "beatloop_4_activate" : "reloop_toggle";
    }
    RMX.momentary(d, control, value, group, key);
};

RMX.prev = function(channel, control, value, status, group) {
    RMX.log("prev", control, value, group);
    var d = RMX.decks[group];
    RMX.led(control, value);
    RMX.momentary(d, control, value, group, value && RMX.shifted(d) ? "beatjump_backward" : "back");
};

RMX.next = function(channel, control, value, status, group) {
    RMX.log("next", control, value, group);
    var d = RMX.decks[group];
    RMX.led(control, value);
    RMX.momentary(d, control, value, group, value && RMX.shifted(d) ? "beatjump_forward" : "fwd");
};

RMX.sync = function(channel, control, value, status, group) {
    RMX.log("sync", control, value, group);
    var d = RMX.decks[group];
    if (value) {
        if (RMX.shifted(d)) {
            RMX.momentary(d, control, value, group, "bpm_tap");
            return;
        }
        d.syncLong = false;
        d.syncTimer = engine.beginTimer(500, function() {
            d.syncTimer = 0;
            d.syncLong = true;
            RMX.toggle(group, "sync_enabled");
        }, true);
        return;
    }
    if (d.held[control]) { // shift + sync (tap tempo) release
        RMX.momentary(d, control, value, group, null);
        return;
    }
    if (d.syncTimer) {
        engine.stopTimer(d.syncTimer);
        d.syncTimer = 0;
    }
    if (!d.syncLong) {
        if (engine.getValue(group, "sync_enabled")) {
            engine.setValue(group, "sync_enabled", 0);
        } else {
            engine.setValue(group, "beatsync", 1);
        }
    }
};

RMX.beatlock = function(channel, control, value, status, group) {
    RMX.log("beatlock", control, value, group);
    var d = RMX.decks[group];
    if (!value) {
        RMX.momentary(d, control, value, group, null);
    } else if (RMX.shifted(d)) {
        RMX.momentary(d, control, value, group, "sync_key");
    } else {
        RMX.toggle(group, "keylock");
    }
};

RMX.pitchReset = function(channel, control, value, status, group) {
    RMX.log("pitchReset", control, value, group);
    if (!value) {
        return;
    }
    var d = RMX.decks[group];
    if (RMX.shifted(d)) {
        var current = engine.getValue(group, "rateRange");
        var next = RMX.pitchRanges[0];
        for (var i = 0; i < RMX.pitchRanges.length; i++) {
            if (RMX.pitchRanges[i] > current + 0.001) {
                next = RMX.pitchRanges[i];
                break;
            }
        }
        engine.setValue(group, "rateRange", next);
        console.log("RMX " + group + " pitch range now +/-" + Math.round(next * 100) + "%");
    } else {
        engine.setValue(group, "rate", 0);
    }
};

RMX.kill = function(group, which) {
    RMX.toggle(RMX.eqGroup(group), "button_parameter" + which);
};
RMX.killHigh = function(channel, control, value, status, group) {
    RMX.log("killHigh", control, value, group);
    if (value) { RMX.kill(group, 3); }
};
RMX.killMid = function(channel, control, value, status, group) {
    RMX.log("killMid", control, value, group);
    if (value) { RMX.kill(group, 2); }
};
RMX.killLow = function(channel, control, value, status, group) {
    RMX.log("killLow", control, value, group);
    if (value) { RMX.kill(group, 1); }
};

RMX.load = function(channel, control, value, status, group) {
    RMX.log("load", control, value, group);
    var d = RMX.decks[group];
    if (value) {
        RMX.momentary(d, control, value, group, RMX.shifted(d) ? "eject" : "LoadSelectedTrack");
    } else {
        RMX.momentary(d, control, value, group, null);
    }
};

RMX.source = function(channel, control, value, status, group) {
    RMX.log("source", control, value, group);
    if (value) { RMX.toggle(group, "passthrough"); }
};

RMX.cueSelect = function(channel, control, value, status, group) {
    RMX.log("cueSelect", control, value, group);
    if (value) { RMX.toggle(group, "pfl"); }
};

// ------------------------------------------------------- deck knobs/faders
RMX.gain = function(channel, control, value, status, group) {
    engine.setParameter(group, "pregain", RMX.knob(value));
};
RMX.treble = function(channel, control, value, status, group) {
    engine.setValue(RMX.eqGroup(group), "parameter3", RMX.eqValue(value));
};
RMX.medium = function(channel, control, value, status, group) {
    engine.setValue(RMX.eqGroup(group), "parameter2", RMX.eqValue(value));
};
RMX.bass = function(channel, control, value, status, group) {
    if (RMX.shifted(RMX.decks[group])) {
        engine.setValue(RMX.quickFxGroup(group), "super1", RMX.knob(value));
    } else {
        engine.setValue(RMX.eqGroup(group), "parameter1", RMX.eqValue(value));
    }
};
RMX.volume = function(channel, control, value, status, group) {
    engine.setParameter(group, "volume", value / 0x7F);
};
RMX.rate = function(channel, control, value, status, group) {
    engine.setParameter(group, "rate", RMX.knob(value));
};

RMX.jog = function(channel, control, value, status, group) {
    var d = RMX.decks[group];
    var ticks = value >= 0x40 ? value - 0x80 : value; // + = clockwise
    if (RMX.upHeld || RMX.downHeld) {
        engine.setValue("[Library]", "MoveVertical", ticks > 0 ? 1 : -1);
        return;
    }
    if (RMX.scratchMode) {
        if (!d.scratching) {
            engine.scratchEnable(d.num, RMX.scratchTicks, RMX.scratchRPM, RMX.scratchAlpha, RMX.scratchBeta);
            d.scratching = true;
        }
        if (d.scratchTimer) {
            engine.stopTimer(d.scratchTimer);
        }
        engine.scratchTick(d.num, ticks);
        // No touch sensor on the RMX jogs: stop scratching once the wheel rests.
        d.scratchTimer = engine.beginTimer(60, function() {
            d.scratchTimer = 0;
            d.scratching = false;
            engine.scratchDisable(d.num, true);
        }, true);
        return;
    }
    engine.setValue(group, "jog", RMX.shifted(d) ? ticks * 10 : ticks);
};

// ------------------------------------------------------------ centre/mixer
RMX.crossfader = function(channel, control, value, status, group) {
    engine.setParameter(RMX.MAIN, "crossfader", RMX.knob(value));
};
RMX.mainVolume = function(channel, control, value, status, group) {
    // Fader at the top = unity gain (no boost), so the main out can't clip from the fader.
    engine.setValue(RMX.MAIN, "gain", value / 0x7F);
};
RMX.balance = function(channel, control, value, status, group) {
    engine.setParameter(RMX.MAIN, "balance", RMX.knob(value));
};
RMX.headMix = function(channel, control, value, status, group) {
    engine.setParameter(RMX.MAIN, "headMix", RMX.knob(value));
};

RMX.scratch = function(channel, control, value, status, group) {
    RMX.log("scratch", control, value, group);
    if (value) {
        RMX.scratchMode = !RMX.scratchMode;
        RMX.led(RMX.global.scratch, RMX.scratchMode);
    }
};

RMX.up = function(channel, control, value, status, group) {
    RMX.log("up", control, value, group);
    RMX.upHeld = value > 0;
    RMX.led(control, value);
    if (value) { engine.setValue("[Library]", "MoveUp", 1); }
};
RMX.down = function(channel, control, value, status, group) {
    RMX.log("down", control, value, group);
    RMX.downHeld = value > 0;
    RMX.led(control, value);
    if (value) { engine.setValue("[Library]", "MoveDown", 1); }
};
RMX.left = function(channel, control, value, status, group) {
    RMX.log("left", control, value, group);
    RMX.led(control, value);
    if (value) { engine.setValue("[Library]", "MoveFocusBackward", 1); }
};
RMX.right = function(channel, control, value, status, group) {
    RMX.log("right", control, value, group);
    RMX.led(control, value);
    if (value) { engine.setValue("[Library]", "MoveFocusForward", 1); }
};

RMX.mic = function(channel, control, value, status, group) {
    console.log("RMX Mic On/Off button: cc=0x" + control.toString(16) + " value=0x" + value.toString(16));
    if (value) { RMX.toggle("[Microphone]", "talkover"); }
};

// ------------------------------------------------------------ LED feedback
RMX.connectLed = function(group, key, id, test) {
    var conn = engine.makeConnection(group, key, function(value) {
        RMX.led(id, test ? test(value) : value > 0);
    });
    if (conn) {
        RMX.connections.push(conn);
    } else {
        console.warn("RMX: could not connect LED to " + group + " " + key);
    }
};

RMX.updatePlayLed = function(group) {
    var d = RMX.decks[group];
    if (!d.eotTimer) {
        RMX.led(d.ids.play, engine.getValue(group, "play_indicator") > 0);
    }
};

RMX.endOfTrack = function(value, group) {
    var d = RMX.decks[group];
    if (value && !d.eotTimer) {
        d.eotOn = true;
        d.eotTimer = engine.beginTimer(250, function() {
            d.eotOn = !d.eotOn;
            RMX.led(d.ids.play, d.eotOn);
        });
    } else if (!value && d.eotTimer) {
        engine.stopTimer(d.eotTimer);
        d.eotTimer = 0;
        RMX.updatePlayLed(group);
    }
};

RMX.connectDeckLeds = function(group) {
    var d = RMX.decks[group];
    var ids = d.ids;
    var eq = RMX.eqGroup(group);
    var isSet = function(v) { return v >= 0; }; // loop positions are -1 when unset

    RMX.connections.push(engine.makeConnection(group, "play_indicator", function() {
        RMX.updatePlayLed(group);
    }));
    RMX.connections.push(engine.makeConnection(group, "end_of_track", RMX.endOfTrack));
    RMX.connectLed(group, "cue_indicator", ids.cue);
    for (var n = 1; n <= 3; n++) {
        RMX.connectLed(group, "hotcue_" + n + "_status", ids.keypad[n - 1]);
    }
    RMX.connectLed(group, "loop_start_position", ids.keypad[3], isSet);
    RMX.connectLed(group, "loop_end_position", ids.keypad[4], isSet);
    RMX.connectLed(group, "loop_enabled", ids.keypad[5]);
    RMX.connectLed(group, "sync_enabled", ids.sync);
    RMX.connectLed(group, "keylock", ids.beatlock);
    RMX.connectLed(group, "rate", ids.pitchReset, function(v) { return Math.abs(v) < 0.0001; });
    RMX.connectLed(eq, "button_parameter3", ids.killHigh);
    RMX.connectLed(eq, "button_parameter2", ids.killMid);
    RMX.connectLed(eq, "button_parameter1", ids.killLow);
    RMX.connectLed(group, "track_loaded", ids.load);
    RMX.connectLed(group, "passthrough", ids.source);
    RMX.connectLed(group, "pfl", ids.cueSelect);
};

RMX.allLedsOff = function() {
    for (var id = 0x01; id <= 0x2E; id++) {
        RMX.led(id, false);
    }
    // Hardware blink addresses (button + 0x30) used by the stock mapping for Play/Cue.
    [0x3B, 0x3C, 0x53, 0x54].forEach(function(id) { RMX.led(id, false); });
};

RMX.syncAllLeds = function() {
    RMX.allLedsOff();
    for (var i = 0; i < RMX.connections.length; i++) {
        if (RMX.connections[i]) {
            RMX.connections[i].trigger();
        }
    }
    RMX.led(RMX.global.scratch, RMX.scratchMode);
};

// ---------------------------------------------------------------- lifecycle
RMX.init = function(id) {
    Object.keys(RMX.decks).forEach(function(group) {
        var d = RMX.decks[group];
        d.shift = false;
        d.shiftUsed = false;
        d.held = {};
        d.scratching = false;
        d.scratchTimer = 0;
        d.syncTimer = 0;
        d.eotTimer = 0;

        engine.softTakeover(group, "pregain", true);
        engine.softTakeover(group, "volume", true);
        engine.softTakeover(group, "rate", true);
        engine.softTakeover(RMX.eqGroup(group), "parameter1", true);
        engine.softTakeover(RMX.eqGroup(group), "parameter2", true);
        engine.softTakeover(RMX.eqGroup(group), "parameter3", true);
        engine.softTakeover(RMX.quickFxGroup(group), "super1", true);

        RMX.connectDeckLeds(group);
    });
    engine.softTakeover(RMX.MAIN, "crossfader", true);
    engine.softTakeover(RMX.MAIN, "gain", true);
    engine.softTakeover(RMX.MAIN, "balance", true);
    engine.softTakeover(RMX.MAIN, "headMix", true);
    RMX.connectLed("[Microphone]", "talkover", RMX.global.mic);

    // The MIDI output port isn't ready yet while init() runs (Mixxx logs
    // "not open for output"), so push the LED state shortly afterwards.
    engine.beginTimer(500, RMX.syncAllLeds, true);
    console.log("RMX custom mapping initialized for " + id);
};

RMX.shutdown = function() {
    RMX.allLedsOff();
};
