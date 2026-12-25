import { useState } from "react";
import { useSharedCardStack } from "@baditaflorin/mesh-common";
import type { MeshConfig, YRoom } from "@baditaflorin/mesh-common";
import { useGroups } from "./useGroups";

type Props = { room: YRoom | null; config: MeshConfig };

export function Feature({ room, config }: Props) {
  const deck = useSharedCardStack(room);
  const [label, setLabel] = useState("");
  const groups = useGroups(room);
  const [groupName, setGroupName] = useState("");
  const phones = (room?.peerCount ?? 0) + 1;

  const cardsIn = (group: string) =>
    deck.cards.map((card, index) =>
      groups.of(card.id) !== group ? null : (
        <article className={card.flipped ? "card flipped" : "card"} key={card.id}>
          <p className="card-number">Card {index + 1}</p>
          <p>{card.flipped ? card.label : "Hidden until flipped"}</p>
          {card.flipped && groups.names.length > 0 ? (
            <select
              aria-label={`Group of card ${index + 1}`}
              value={group}
              onChange={(event) => groups.put(card.id, event.target.value)}
            >
              <option value="">Not sorted</option>
              {groups.names.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          ) : null}
          <button aria-pressed={card.flipped} type="button" onClick={() => deck.flip(card.id)}>
            {card.flipped ? "Hide card" : "Flip card"}
          </button>
        </article>
      ),
    );
  const sizeOf = (group: string) => deck.cards.filter((c) => groups.of(c.id) === group).length;

  return (
    <main className="card-sorter">
      <h1>{config.appName}</h1>
      <p className="lede">
        Add cards, flip them when everybody is ready, then sort them into groups. The room shares
        the cards and the groups.
      </p>
      <form
        className="card-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (deck.add(label)) setLabel("");
        }}
      >
        <label htmlFor="card-label">New card</label>
        <div className="input-row">
          <input
            id="card-label"
            maxLength={120}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="e.g. Invite a neighbour"
          />
          <button type="submit" disabled={!room || !label.trim()}>
            Add card
          </button>
        </div>
      </form>
      <p className="status" aria-live="polite">
        {deck.cards.length} shared card{deck.cards.length === 1 ? "" : "s"}
      </p>
      {deck.cards.some((card) => card.flipped) ? (
        <form
          className="input-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (groups.add(groupName)) setGroupName("");
          }}
        >
          <input
            aria-label="New group"
            maxLength={40}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="Name a group, e.g. This week"
          />
          <button type="submit" disabled={!groupName.trim()}>
            Add group
          </button>
        </form>
      ) : null}
      {groups.names.length && sizeOf("") ? (
        <h2 className="group-name">Not sorted ({sizeOf("")})</h2>
      ) : null}
      {!deck.cards.length || sizeOf("") ? (
        <section className="cards" aria-label="Shared cards">
          {deck.cards.length ? (
            cardsIn("")
          ) : (
            <p className="empty">No cards yet. Add one to start the shared stack.</p>
          )}
        </section>
      ) : null}
      {groups.names.map((name) => (
        <section aria-label={`Group ${name}`} key={name}>
          <div className="group-head">
            <h2 className="group-name">
              {name} ({sizeOf(name)})
            </h2>
            {sizeOf(name) === 0 ? (
              <button
                aria-label={`Remove group ${name}`}
                type="button"
                onClick={() => groups.remove(name)}
              >
                Remove
              </button>
            ) : null}
          </div>
          <div className="cards">{cardsIn(name)}</div>
        </section>
      ))}
      <p className="feature-status">
        {room ? `Connected · ${phones} phone${phones === 1 ? "" : "s"} in the room` : "Connecting…"}
      </p>
    </main>
  );
}
