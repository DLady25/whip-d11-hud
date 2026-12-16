-- The radio indicator (ui/radio.js), under WHIP's voice circle: shown only while the player has whip_voice's radio
-- (D11Hud.RadioSlot: anywhere on the player, or only in one equipment slot), off or on (with the frequency) and on
-- speaker, from whip_voice's own word to this player (whip_voice:client:radioState).
-- Talking on it: whip_voice tells only whip_core's voice gauge (it turns to the radio colour), so the indicator does
-- not light up. A whip_voice that fires the local event whip_voice:talkChanged(on, onRadio) and exports
-- GetRadioState() lights it too; both are optional and nothing breaks without them.
-- After a restart of d11_hud the radio reads off until whip_voice speaks again (a change of the radio, or login).

if D11Hud.Radio == false then return end

local ITEM = 'radio'   -- whip_voice's radio item
local SLOT = D11Hud.RadioSlot

--- Is the radio where it is shown from: in its equipment slot, or (RadioSlot = false) anywhere on the player.
local function equipped()
    if type(SLOT) ~= 'table' then
        return Hud.core('HasItem', ITEM) == true
    end
    local inv = Hud.core('GetInventory')
    local slots = type(inv) == 'table' and inv[SLOT.pocket] or nil
    local d = type(slots) == 'table' and (slots[SLOT.slot] or slots[tostring(SLOT.slot)]) or nil
    return type(d) == 'table' and d.item == ITEM
end
local radio = { has = false, on = false, freq = nil, speaker = false, talking = false }
local sent = nil

local function push()
    local key = ('%s|%s|%s|%s|%s'):format(radio.has, radio.on, radio.freq, radio.speaker, radio.talking)
    if key == sent then return end
    sent = key
    Hud.set('radio', { has = radio.has, on = radio.on, freq = radio.freq, speaker = radio.speaker, talking = radio.talking })
end

--- Ask whip_voice how the radio is now, where it can say (optional GetRadioState, see the top of this file).
local function pull()
    if GetResourceState('whip_voice') ~= 'started' then return end
    local ok, s = pcall(function() return exports.whip_voice:GetRadioState() end)
    if ok and type(s) == 'table' then
        radio.on, radio.freq, radio.speaker = s.on == true, s.freq, s.speaker == true
        radio.talking = radio.on and s.talking == true
    end
end

RegisterNetEvent('whip_voice:client:radioState', function(s)
    if type(s) ~= 'table' then return end
    radio.on = s.on == true
    radio.freq = radio.on and tonumber(s.freq) or nil
    radio.speaker = radio.on and s.speaker == true
    if not radio.on then radio.talking = false end
    push()
end)

AddEventHandler('whip_voice:talkChanged', function(on, onRadio)
    radio.talking = on == true and onRadio == true and radio.on
    push()
end)

AddEventHandler('onClientResourceStart', function(res)
    if res == 'whip_voice' then pull(); push() end
end)

CreateThread(function()
    pull()
    while true do
        radio.has = equipped()
        push()
        Wait(1000)
    end
end)
