import "mocha";
import { expect } from "chai";
import { Engine } from "../../src/Engine/Engine";
import { IPosition } from "../../src/Analysis/IPosition";
import { IResult } from "../../src/Analysis/IResult";
import { enginePath } from "./util";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// After 1.Nf3 Nf6 2.Ng1 Ng8 3.Nf3 Nf6 4.Ng1, ...Ng8 is the third occurrence of
// the start position: a draw, but only to an engine that was sent the moves.
function scoreOfNg8(position: IPosition): Promise<number> {
  return new Promise((resolve) => {
    const engine = new Engine(enginePath);
    engine.start(() => {
      engine.analyzePosition(
        position,
        { depth: 12, searchmoves: "f6g8" },
        (result: IResult): void => {
          engine.quit();
          resolve(result.analysis.score!.value);
        },
      );
    });
  });
}

describe("Position", (): void => {
  before(function () {
    if (!enginePath) this.skip();
  });

  it("sends the move history, so the engine sees a repetition draw", async (): Promise<void> => {
    const withMoves = await scoreOfNg8({
      fen: START,
      moves: ["g1f3", "g8f6", "f3g1", "f6g8", "g1f3", "g8f6", "f3g1"],
    });
    const fenOnly = await scoreOfNg8({
      fen: "rnbqkb1r/pppppppp/5n2/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 8 5",
    });
    expect(withMoves).to.eq(0);
    expect(fenOnly).to.not.eq(0);
  });
});
