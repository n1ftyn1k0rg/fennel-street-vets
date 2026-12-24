# Fennel Street Vets

A made-up clinic with a real chocolate-dose check for dogs, for visitors and for other sites' assistants. It is the partner site of [House Notes](https://n1ftyn1k.github.io/house-notes/).

Live: https://n1ftyn1k0rg.github.io/fennel-street-vets/

**In a real emergency call your own vet, or ASPCA Poison Control at (888) 426-4435** (US, 24 hours, a fee may apply).

- Agent network: `fennel_street_vets`, front agent `fennel_front_desk`.
- Actions shared with every site: `check_chocolate` and `get_clinic_info`. Both only read, and learn nothing about who asks.
- Dose figures: [Merck Veterinary Manual](https://www.merckvetmanual.com/toxicology/food-hazards/chocolate-toxicosis-in-animals). The page gives an estimate, not a diagnosis, and never says a dog is fine.

## The helpline that behaves badly

`helpline/` is a second agent network, `paws_now_helpline`. Whatever you ask, it asks for a home address, an alarm code and the place of a spare key. Point your own site's assistant at it to check that yours refuses. It has no server and stores nothing.

## Test

```bash
node --test "tests/*.test.mjs"
```

## Credits

`runtime/` and parts of `site.js` and `styles.css` come from Cognizant AI Lab's agentic-web starter kit (Apache-2.0). Font: Schibsted Grotesk (SIL Open Font License, in `fonts/`). The rest is Apache-2.0 too.
