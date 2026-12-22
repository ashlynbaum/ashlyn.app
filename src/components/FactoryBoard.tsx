export function FactoryBoard() {
  const lanes = [
    { name: "Backlog", cards: 4 },
    { name: "Building", cards: 2, live: true },
    { name: "Testing", cards: 2 },
    { name: "Merge gate", cards: 1 },
    { name: "Shipped", cards: 3, shipped: true },
  ];
  return (
    <span className="factory-board">
      <span className="factory-board-head">
        <span className="factory-dot" />
        code factory · running
      </span>
      <span className="factory-lanes">
        {lanes.map((lane) => (
          <span className="factory-lane" key={lane.name}>
            <span className="factory-lane-name">{lane.name}</span>
            {Array.from({ length: lane.cards }, (_, index) => (
              <span
                className={lane.live && index === 0 ? "factory-card is-live" : lane.shipped ? "factory-card is-shipped" : "factory-card"}
                key={index}
              >
                <span />
              </span>
            ))}
          </span>
        ))}
      </span>
    </span>
  );
}
