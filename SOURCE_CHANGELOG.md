# Mini Road Racer 3D – Source improvement changelog

This ZIP is based on the uploaded `Mini_Road_Racer_3D_Source_Code(1).zip` project, not a replacement game.

## Implemented in this pass
- Hardened text wrapping, button sizing, modal overflow and responsive garage layouts.
- Added eight procedural player-car body styles: starter, sports, muscle, luxury, racing, SUV, hypercar and electric. Selecting an owned vehicle rebuilds the visible player model with its style.
- Added distinct synthesized Web Audio engine profiles by vehicle category (waveform/filter/frequency behaviour) and vehicle-specific dual-tone synthesized horns.
- Horn is press-and-hold on H and on the mobile horn button; release stops it.
- Added front headlight flash (F / mobile FLASH), player left/right indicators (Q/E / mobile buttons), and a cautious simplified same-direction traffic yield response when a clear lane is found.
- Added varied procedural traffic silhouettes for hatchbacks, sedans, SUVs, trucks, buses and sports cars.
- Added a Back to Game button and made the main resume action resume an already-running race instead of resetting it.

## Important limitations
- Engine and horn sounds are synthesized, not recorded samples. The profiles differ in oscillator waveform, frequency range and filtering, but they are not authentic recordings of real engines.
- Traffic remains a simplified highway prototype. There is no fully modelled road network, side-road junction system, true opposing-direction traffic simulation, or advanced multi-agent collision prediction.
- Headlight-flash yielding is limited to a nearby same-direction vehicle and checks for a clear adjacent lane. It is not a complete traffic negotiation system.
- Procedural models are stylized original geometry, not detailed licensed production-car models.
- The code passed a JavaScript syntax check. A full interactive browser/device test suite was not available in this environment; test locally before deployment.
