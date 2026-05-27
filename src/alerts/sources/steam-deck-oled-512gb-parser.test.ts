import { describe, expect, it } from "vitest";
import { parseSteamDeckOled512Availability } from "./steam-deck-oled-512gb-parser.ts";

describe("parseSteamDeckOled512Availability", () => {
  it("detects the 512 GB OLED model as available when it has buy text", () => {
    const html = `
      <main>
        <section>
          <h2>Steam Deck OLED</h2>
          <div>
            <h3>512GB OLED</h3>
            <p>Available now</p>
            <button>Add to Cart</button>
          </div>
        </section>
      </main>
    `;

    expect(parseSteamDeckOled512Availability(html)).toMatchObject({
      available: true
    });
  });

  it("treats an out-of-stock 512 GB OLED model as unavailable", () => {
    const html = `
      <main>
        <section>
          <h3>512 GB OLED</h3>
          <p>Out of stock</p>
        </section>
      </main>
    `;

    expect(parseSteamDeckOled512Availability(html)).toMatchObject({
      available: false
    });
  });

  it("does not treat another model's availability as 512 GB OLED availability", () => {
    const html = `
      <main>
        <section>
          <h3>256GB LCD</h3>
          <button>Add to Cart</button>
        </section>
        <section>
          <h3>512 GB OLED</h3>
          <p>Sold out</p>
        </section>
      </main>
    `;

    expect(parseSteamDeckOled512Availability(html)).toMatchObject({
      available: false
    });
  });
});
