import "mocha";
import { expect } from "chai";
import { Parser } from "../src";
import { IEngineOption } from "../src/Engine/IEngineOption";

describe("Parser", (): void => {
    describe("parseBestMove", () => {
        it("move only", (): void => {
            const result = Parser.parseBestMove('bestmove e2e4');
            expect(result).to.deep.eq(['e2e4', null]);
        });

        it("move and ponder", (): void => {
            const result = Parser.parseBestMove('bestmove e2e4 ponder e7e5');
            expect(result).to.deep.eq(['e2e4', 'e7e5']);
        });

        it("keeps a promotion on the move and the ponder", (): void => {
            expect(Parser.parseBestMove('bestmove a7a8q')).to.deep.eq(['a7a8q', null]);
            expect(Parser.parseBestMove('bestmove a7b8n ponder h2h1r')).to.deep.eq(['a7b8n', 'h2h1r']);
        });

        it("keeps a null move", (): void => {
            expect(Parser.parseBestMove('bestmove (none)')).to.deep.eq([null, null]);
        });
    });

    describe("parseScore", () => {
        it("an exact score has no bound", (): void => {
            expect(Parser.parseScore('info depth 20 multipv 1 score cp 25 nodes 1000 pv e2e4')).to.deep.eq({ type: 'cp', value: 25 });
            expect(Parser.parseScore('info depth 20 multipv 1 score mate -3 nodes 1000 pv e2e4')).to.deep.eq({ type: 'mate', value: -3 });
        });

        it("keeps a bound", (): void => {
            expect(Parser.parseScore('info depth 35 seldepth 43 multipv 1 score cp 22 upperbound nodes 1000 pv e2e4')).to.deep.eq({ type: 'cp', value: 22, bound: 'upper' });
            expect(Parser.parseScore('info depth 18 score mate 3 lowerbound nodes 1000 pv e2e4')).to.deep.eq({ type: 'mate', value: 3, bound: 'lower' });
        });

        it("keeps a bound printed after wdl", (): void => {
            // Stockfish 16 with UCI_ShowWDL on.
            expect(Parser.parseScore('info depth 23 seldepth 38 multipv 1 score cp 34 wdl 45 954 1 upperbound nodes 1000 nps 900000 time 5000 pv e2e4 e7e5')).to.deep.eq({ type: 'cp', value: 34, bound: 'upper' });
        });

        it("no score", (): void => {
            expect(Parser.parseScore('info depth 12 currmove e2e4 currmovenumber 1')).to.eq(null);
        });
    });

    describe("parseDepth", () => {
        it("depth first", (): void => {
            expect(Parser.parseDepth('info depth 20 seldepth 28 multipv 1 score cp 25 pv e2e4')).to.eq(20);
        });

        it("depth after multipv", (): void => {
            // Patricia.
            expect(Parser.parseDepth('info multipv 1 depth 24 seldepth 31 score cp 25 pv e2e4')).to.eq(24);
        });

        it("seldepth alone is no depth", (): void => {
            expect(Parser.parseDepth('info seldepth 31 nodes 1000')).to.eq(null);
        });
    });

    describe("parseCurrmove", () => {
        it("plain move", (): void => {
            expect(Parser.parseCurrmove('info depth 12 currmove e2e4 currmovenumber 1')).to.eq('e2e4');
        });

        it("keeps a promotion", (): void => {
            expect(Parser.parseCurrmove('info depth 30 currmove c2c1q currmovenumber 1')).to.eq('c2c1q');
            expect(Parser.parseCurrmove('info currmove h7h8b')).to.eq('h7h8b');
        });
    });

    describe("parse Moves", (): void => {
        it("without piece promotion", (): void => {
            const result = Parser.parseMoves('info depth 20 seldepth 33 multipv 1 score cp 257 nodes 1701160 nps 4129029 tbhits 0 time 412 pv f1f2 g4f2 g1f2 e8g8 f2g1 d7d6 a2a4 g8h8 b2b3 c6a5 c1b2 f7f5 d1e1 d8e8 e4f5 a5c4 d2c4 c8f5 c4e3 f5g6 e1g3 g6h5 a1f1');
            expect(result).to.deep.include('f1f2')
        });
        it("with piece promotion", (): void => {
            const result = Parser.parseMoves('info depth 20 seldepth 8 multipv 1 score mate 4 nodes 10380 nps 5190000 tbhits 0 time 2 pv a2a1q b3c2 a1b2 c2d3 b2d2 d3e4 d2d5');
            expect(result).to.deep.include('a2a1q')
        });
    });

    describe("parseWdl", (): void => {
        it("parses wdl from info string", (): void => {
            const result = Parser.parseWdl('info depth 12 seldepth 15 multipv 1 score cp 25 wdl 450 400 150 nodes 8000 nps 400000 time 20 pv e2e4 e7e5');
            expect(result).to.deep.eq({ win: 450, draw: 400, loss: 150 });
        });

        it("returns null when no wdl present", (): void => {
            const result = Parser.parseWdl('info depth 20 seldepth 33 multipv 1 score cp 257 nodes 1701160 nps 4129029 time 412 pv f1f2');
            expect(result).to.eq(null);
        });
    });

    describe("parseMovesleft", (): void => {
        it("parses movesleft from info string", (): void => {
            const result = Parser.parseMovesleft('info depth 12 score cp 25 wdl 450 400 150 movesleft 42 nodes 8000 nps 400000 time 20 pv e2e4');
            expect(result).to.eq(42);
        });

        it("returns null when no movesleft present", (): void => {
            const result = Parser.parseMovesleft('info depth 20 seldepth 33 multipv 1 score cp 257 nodes 1701160 nps 4129029 time 412 pv f1f2');
            expect(result).to.eq(null);
        });
    });

    describe("parseVerboseMoveStats", (): void => {
        it("parses verbose move stats line", (): void => {
            const result = Parser.parseVerboseMoveStats('info string e2e4  (322 ) N:      67 (+ 1) (P: 25.22%) (WL:  0.11098) (D: 0.439) (M: 161.8) (Q:  0.11098) (U: 0.08953) (S:  0.19951) (V:  0.1110) ');
            expect(result).to.deep.eq({
                move: 'e2e4',
                visits: 67,
                policy: 25.22,
                winLoss: 0.11098,
                draw: 0.439,
                movesLeft: 161.8,
                q: 0.11098,
            });
        });

        it("parses move with promotion", (): void => {
            const result = Parser.parseVerboseMoveStats('info string a7a8q  (123 ) N:      10 (+ 0) (P:  5.00%) (WL:  0.50000) (D: 0.300) (M: 10.0) (Q:  0.50000) (U: 0.10000) (S:  0.20000) (V:  0.5000) ');
            expect(result).to.not.eq(null);
            expect(result!.move).to.eq('a7a8q');
        });

        it("returns null for non-move info string", (): void => {
            const result = Parser.parseVerboseMoveStats('info string node  (  20) N:     194 (+ 1) (P: 89.11%) (WL:  0.09404) (D: 0.452) (M: 165.7) (Q:  0.09404) (V:  0.0889) ');
            expect(result).to.eq(null);
        });

        it("returns null for regular info line", (): void => {
            const result = Parser.parseVerboseMoveStats('info depth 20 seldepth 33 multipv 1 score cp 257 nodes 1701160 nps 4129029 time 412 pv f1f2');
            expect(result).to.eq(null);
        });
    });

    describe("parseOption", (): void => {
        it("no default", (): void => {
            const result = Parser.parseOption('option name Debug Log File type string default');
            expect(result).to.deep.eq({
                name: "Debug Log File",
                type: "string",
                default: null,
                vars: null,
                max: null,
                min: null,
            });
        });

        it("has default", (): void => {
            const result = Parser.parseOption('option name Ponder type check default false');
            expect(result).to.deep.eq({
                name: "Ponder",
                type: "check",
                default: "false",
                vars: null,
                max: null,
                min: null,
            });
        });

        it("has min and max", (): void => {
            const result = Parser.parseOption('option name Contempt type spin default 0 min -100 max 100');
            expect(result).to.deep.eq({
                name: "Contempt",
                type: "spin",
                default: "0",
                vars: null,
                max: "100",
                min: "-100",
            });
        });

        it("has vars", (): void => {
            const result = Parser.parseOption('option name Contempt type combo default Both var Off var White var Black var Both');
            expect(result).to.deep.eq({
                name: "Contempt",
                type: "combo",
                default: "Both",
                vars: [
                    "Off",
                    "White",
                    "Black",
                    "Both",
                ],
                max: null,
                min: null,
            });
        });

        it("treats <empty> default as an empty string", (): void => {
            const result = Parser.parseOption('option name SyzygyPath type string default <empty>');
            expect(result).to.deep.eq({
                name: "SyzygyPath",
                type: "string",
                default: "",
                vars: null,
                max: null,
                min: null,
            });
        });

        // Lines below are verbatim from real `uci` dumps (trailing spaces kept).
        const opt = (o: Partial<IEngineOption>): IEngineOption => ({
            name: "", type: "", default: null, vars: null, max: null, min: null, ...o,
        });

        it("keeps spaces in a string default (Triumviratus 8.0)", (): void => {
            const result = Parser.parseOption('option name UCI_EngineAbout type string default Triumviratus - 8.0 by Francesco Torsello');
            expect(result).to.deep.eq(opt({ name: "UCI_EngineAbout", type: "string", default: "Triumviratus - 8.0 by Francesco Torsello" }));
        });

        it("keeps a path default with spaces whole", (): void => {
            const result = Parser.parseOption('option name SyzygyPath type string default C:\\Program Files\\Syzygy Tables');
            expect(result).to.deep.eq(opt({ name: "SyzygyPath", type: "string", default: "C:\\Program Files\\Syzygy Tables" }));
        });

        it("does not split a string default on min, max, var or type", (): void => {
            const result = Parser.parseOption('option name Notes type string default use min hash or max var type x default y');
            expect(result).to.deep.eq(opt({ name: "Notes", type: "string", default: "use min hash or max var type x default y" }));
        });

        it("parses option names with spaces (Dragon 3.3)", (): void => {
            expect(Parser.parseOption('option name UCI Elo type spin default 3500 min 1 max 3500'))
                .to.deep.eq(opt({ name: "UCI Elo", type: "spin", default: "3500", min: "1", max: "3500" }));
            expect(Parser.parseOption('option name UCI LimitStrength type check default false'))
                .to.deep.eq(opt({ name: "UCI LimitStrength", type: "check", default: "false" }));
            expect(Parser.parseOption('option name Book File type string default komodo.bin'))
                .to.deep.eq(opt({ name: "Book File", type: "string", default: "komodo.bin" }));
        });

        it("keeps spaces in combo var values (Dragon 3.3 Armageddon)", (): void => {
            const result = Parser.parseOption('option name Armageddon type combo default Off var Off var White Must Win var Black Must Win');
            expect(result).to.deep.eq(opt({ name: "Armageddon", type: "combo", default: "Off", vars: ["Off", "White Must Win", "Black Must Win"] }));
        });

        it("keeps spaces in a combo default", (): void => {
            const result = Parser.parseOption('option name Armageddon type combo default White Must Win var Off var White Must Win');
            expect(result).to.deep.eq(opt({ name: "Armageddon", type: "combo", default: "White Must Win", vars: ["Off", "White Must Win"] }));
        });

        it("does not split combo values on min or max", (): void => {
            const result = Parser.parseOption('option name Mode type combo default min time var min time var max depth');
            expect(result).to.deep.eq(opt({ name: "Mode", type: "combo", default: "min time", vars: ["min time", "max depth"] }));
        });

        it("treats `default ` with a trailing space as no default (lc0, Stockfish 16)", (): void => {
            expect(Parser.parseOption('option name LogFile type string default '))
                .to.deep.eq(opt({ name: "LogFile", type: "string" }));
            expect(Parser.parseOption('option name Debug Log File type string default '))
                .to.deep.eq(opt({ name: "Debug Log File", type: "string" }));
        });

        it("treats a bare `default` as no default (Reckless 0.9.0)", (): void => {
            expect(Parser.parseOption('option name SyzygyPath type string default'))
                .to.deep.eq(opt({ name: "SyzygyPath", type: "string" }));
        });

        it("drops trailing spaces after a value", (): void => {
            expect(Parser.parseOption('option name EvalFile type string default nn-consilium.nnue  '))
                .to.deep.eq(opt({ name: "EvalFile", type: "string", default: "nn-consilium.nnue" }));
            expect(Parser.parseOption('option name Hash type spin default 16 min 1 max 1024 '))
                .to.deep.eq(opt({ name: "Hash", type: "spin", default: "16", min: "1", max: "1024" }));
        });

        it("parses a button (Dragon 3.3)", (): void => {
            expect(Parser.parseOption('option name Save Hash to File type button'))
                .to.deep.eq(opt({ name: "Save Hash to File", type: "button" }));
        });

        it("parses spin fields in any order", (): void => {
            expect(Parser.parseOption('option name Threads type spin min 1 max 512 default 1'))
                .to.deep.eq(opt({ name: "Threads", type: "spin", default: "1", min: "1", max: "512" }));
        });

        it("parses lc0 combo and numeric string defaults", (): void => {
            expect(Parser.parseOption('option name HistoryFill type combo default fen_only var no var fen_only var always'))
                .to.deep.eq(opt({ name: "HistoryFill", type: "combo", default: "fen_only", vars: ["no", "fen_only", "always"] }));
            expect(Parser.parseOption('option name MovesLeftQuadraticFactor type string default -0.652100'))
                .to.deep.eq(opt({ name: "MovesLeftQuadraticFactor", type: "string", default: "-0.652100" }));
            expect(Parser.parseOption('option name WeightsFile type string default <autodiscover>'))
                .to.deep.eq(opt({ name: "WeightsFile", type: "string", default: "<autodiscover>" }));
        });

        it("ignores lines that are not option lines", (): void => {
            expect(Parser.parseOption('info string option name Foo type check default true')).to.eq(null);
            expect(Parser.parseOption('id name Dragon 3.3 by Komodo Chess 64-bit ')).to.eq(null);
        });
    });
});
