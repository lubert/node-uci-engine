import "mocha";
import proxyquire from "proxyquire";
import sinon from "sinon";
import { expect } from "chai";

describe("Engine", () => {
    describe("constructor", () => {
        it("raises an error if the process doesn't start", () => {
            class FakeProcess {
                listen = sinon.stub();
                execute = sinon.stub();
                isRunning = false;
            }

            const { Engine } = proxyquire('../src/Engine/Engine', {
                './Process': { Process: FakeProcess },
                '@noCallThru': true,
            });

            expect(() => { new Engine('fake') }).to.throw();
        });
    })
    describe("start", () => {
        it("execute is called", (): void => {
            const executeSpy = sinon.spy();

            class FakeProcess {
                listen = sinon.stub();
                execute = executeSpy;
                isRunning = true;
            }

            const { Engine } = proxyquire('../src/Engine/Engine', {
                './Process': { Process: FakeProcess },
                '@noCallThru': true,
            });
            const engine = new Engine('fake');
            sinon.stub(engine, 'getOptions').callsFake((...args: unknown[]) => (args[0] as () => void)());

            const config = {
                'Ponder': 'true',
                'MultiPV': '4',
            };
            engine.start(null, config);
            expect(executeSpy.args).to.deep.eq([
                ["setoption name Ponder value true"],
                ["setoption name MultiPV value 4"],
                ["isready"]
            ]);
        });
    });

    describe("setOptions", () => {
        it("sends the <empty> sentinel for an empty string value", (): void => {
            const executeSpy = sinon.spy();

            class FakeProcess {
                listen = sinon.stub();
                execute = executeSpy;
                isRunning = true;
            }

            const { Engine } = proxyquire('../src/Engine/Engine', {
                './Process': { Process: FakeProcess },
                '@noCallThru': true,
            });
            const engine = new Engine('fake');

            engine.setOptions({ 'SyzygyPath': '', 'Threads': '4' });
            expect(executeSpy.args).to.deep.eq([
                ["setoption name SyzygyPath value <empty>"],
                ["setoption name Threads value 4"],
            ]);
        });
    });

    describe("go", () => {
        const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
        const OTHER = "r1bqkb1r/5ppp/p2ppn2/1pn5/3NP3/1BN5/PPP2PPP/R1BQR1K1 w kq - 4 10";

        function positionCommand(position: object): string {
            const executeSpy = sinon.spy();

            class FakeProcess {
                listen = sinon.stub();
                execute = executeSpy;
                isRunning = true;
            }

            const { Engine } = proxyquire('../src/Engine/Engine', {
                './Process': { Process: FakeProcess },
                '@noCallThru': true,
            });
            const engine = new Engine('fake');

            engine.go(position, { depth: 10 });
            expect(executeSpy.args[1]).to.deep.eq(["go depth 10"]);
            return executeSpy.args[0][0];
        }

        it("sends a bare fen when there are no moves", (): void => {
            expect(positionCommand({ fen: OTHER })).to.eq(`position fen ${OTHER}`);
            expect(positionCommand({ fen: OTHER, moves: [] })).to.eq(`position fen ${OTHER}`);
        });

        it("sends the moves after the fen", (): void => {
            expect(positionCommand({ fen: OTHER, moves: ["e4e5", "d6e5"] }))
                .to.eq(`position fen ${OTHER} moves e4e5 d6e5`);
        });

        it("sends startpos for the standard start position", (): void => {
            expect(positionCommand({ fen: START })).to.eq("position startpos");
            expect(positionCommand({ fen: START, moves: ["e2e4", "e7e5"] }))
                .to.eq("position startpos moves e2e4 e7e5");
        });
    });

});
