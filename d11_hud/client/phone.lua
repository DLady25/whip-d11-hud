-- The phone on screen: what stands in the bottom-right corner (speedometer, weapon, hints, passenger belt) moves
-- left of it. The phone says where it is with a local event, so any phone can do it:
--   TriggerEvent('d11:phoneFrame', left)    left edge of the phone, 0-1 of the screen's width; false = put away

AddEventHandler('d11:phoneFrame', function(left)
    left = tonumber(left)
    left = left and left > 0 and left < 1 and left or false
    if Hud.state.phone ~= left then Hud.set('phone', left) end
end)

AddEventHandler('onClientResourceStop', function(name)
    if name == 'qs-smartphone' and Hud.state.phone then Hud.set('phone', false) end
end)
