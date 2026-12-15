import type { JSX } from 'react';

/**
 * Meldèv, the mascot of the portal, is a place held: nothing here sends a message, calls the network or stores anything.
 * The three forms below show it where the user will find it once the conversation exists.
 */

function Sprite(): JSX.Element {
  return <span className="meldev-sprite" aria-hidden="true" />;
}

/** The card at the bottom of the right panel on a computer: a composer that cannot be used yet. */
export function Meldev(): JSX.Element {
  return (
    <section className="meldev" aria-labelledby="meldev-titre">
      <div className="meldev-carte">
        <div className="meldev-identite">
          <Sprite />
          <div>
            <h2 id="meldev-titre">Meldèv</h2>
            <span className="meldev-etat">À venir</span>
          </div>
        </div>
        <p id="meldev-indisponible" className="meldev-aide">La conversation est indisponible pour le moment.</p>
        <label htmlFor="meldev-message" className="meldev-libelle">Votre message</label>
        <textarea
          id="meldev-message"
          className="meldev-compositeur"
          rows={2}
          readOnly
          aria-disabled="true"
          aria-describedby="meldev-indisponible"
          placeholder="Conversation à venir"
        />
      </div>
    </section>
  );
}

/** The button at the bottom of the drawer on a phone: announced as unavailable, it does nothing. */
export function MeldevButton(): JSX.Element {
  return (
    <button className="meldev-mobile" type="button" aria-disabled="true" aria-label="Meldèv — conversation indisponible">
      <Sprite />
      <span>
        Meldèv <span className="meldev-mobile-etat">Indisponible</span>
      </span>
    </button>
  );
}

/** The small mark at the bottom of the reduced right panel. */
export function MeldevRail(): JSX.Element {
  return (
    <div className="meldev-rail">
      <Sprite />
      <span>Meldèv</span>
      <span>Indisponible</span>
    </div>
  );
}
