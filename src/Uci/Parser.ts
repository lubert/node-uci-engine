import { IMoveStats } from "../Analysis/IMoveStats";
import { IScore } from "../Analysis/IScore";
import { IWdl } from "../Analysis/IWdl";
import { IEngineOption } from "../Engine/IEngineOption";
import { IEngineId } from "../Engine/IEngineId";

/**
 * @class Parser {
 * @module Parser {
 */
export class Parser {
  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {boolean}
   */
  public static parseUciOk(output: string): boolean {
    return output === "uciok";
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {boolean}
   */
  public static parseIsReady(output: string): boolean {
    return output === "readyok";
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {string[]|null}
   */
  public static parseMoves(output: string): string[] | null {
    const matches = output.match(/info.*pv\s([a-hqnr1-8\s]+)$/);

    if (matches !== null) {
      let moves: string[] = [];
      const parts = matches[1].split(" ");
      for (let i = 0, length = parts.length; i < length; i++) {
        moves.push(parts[i]);
      }
      return moves;
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {Score|null}
   */
  public static parseScore(output: string): IScore | null {
    const matches = output.match(/score\s(\w+)\s([-\d+]+)/);

    if (matches !== null) {
      const score: IScore = {
        type: matches[1],
        value: parseInt(matches[2]),
      };
      // The flag need not follow the value (Stockfish prints wdl between
      // them), so look anywhere after the score and before the pv.
      const rest = output.slice(matches.index! + matches[0].length);
      const pv = rest.search(/\spv\s/);
      const bound = (pv < 0 ? rest : rest.slice(0, pv)).match(
        /\s(lowerbound|upperbound)(?=\s|$)/,
      );
      if (bound?.[1] === "lowerbound") score.bound = "lower";
      if (bound?.[1] === "upperbound") score.bound = "upper";
      return score;
    }

    return null;
  }

  /**
   * @public
   * @staticp
   * @method
   * @param {string} output
   * @return {string|null}
   */
  public static parseBestMove(
    output: string,
  ): [string | null, string | null] | null {
    const matches = output.match(
      /^(bestmove)(?:\s([a-h][1-8][a-h][1-8][qrbn]?)(?:\sponder\s([a-h][1-8][a-h][1-8][qrbn]?))?)?/,
    );

    if (matches !== null) {
      return [matches[2] || null, matches[3] || null];
    }

    return null;
  }

  /**
   * @public
   * @staticp
   * @method
   * @param {string} output
   * @return {string|null}
   */
  public static parseCurrmove(output: string): string | null {
    const matches = output.match(/currmove\s([a-h][1-8][a-h][1-8][qrbn]?)/);

    if (matches !== null) {
      return matches[1];
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseCurrmoveNumber(output: string): number | null {
    const matches = output.match(/currmovenumber\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseDepth(output: string): number | null {
    const matches = output.match(/(?:^|\s)depth\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseHashfull(output: string): number | null {
    const matches = output.match(/hashfull\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {IEngineId|null}
   */
  public static parseId(output: string): IEngineId | null {
    const matches = output.match(/^id\s(\S+)\s(.+)/);

    if (matches !== null) {
      return {
        name: matches[1],
        value: matches[2],
      };
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseMultiPv(output: string): number | null {
    const matches = output.match(/multipv\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseNodes(output: string): number | null {
    const matches = output.match(/nodes\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseNps(output: string): number | null {
    const matches = output.match(/nps\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseSeldepth(output: string): number | null {
    const matches = output.match(/seldepth\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseTime(output: string): number | null {
    const matches = output.match(/time\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {IWdl|null}
   */
  public static parseWdl(output: string): IWdl | null {
    const matches = output.match(/wdl\s(\d+)\s(\d+)\s(\d+)/);

    if (matches !== null) {
      return {
        win: parseInt(matches[1]),
        draw: parseInt(matches[2]),
        loss: parseInt(matches[3]),
      };
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {number|null}
   */
  public static parseMovesleft(output: string): number | null {
    const matches = output.match(/movesleft\s(\d+)/);

    if (matches !== null) {
      return parseInt(matches[1]);
    }

    return null;
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {IMoveStats|null}
   */
  public static parseVerboseMoveStats(output: string): IMoveStats | null {
    const moveMatch = output.match(
      /^info string ([a-h][1-8][a-h][1-8][qrbn]?)\s/,
    );

    if (moveMatch === null) {
      return null;
    }

    const p = output.match(/\(P:\s*([\d.]+)%\)/);
    const n = output.match(/N:\s*(\d+)/);
    const wl = output.match(/\(WL:\s*([-\d.]+)\)/);
    const d = output.match(/\(D:\s*([\d.]+)\)/);
    const m = output.match(/\(M:\s*([\d.]+)\)/);
    const q = output.match(/\(Q:\s*([-\d.]+)\)/);

    return {
      move: moveMatch[1],
      visits: n ? parseInt(n[1]) : 0,
      policy: p ? parseFloat(p[1]) : 0,
      winLoss: wl ? parseFloat(wl[1]) : 0,
      draw: d ? parseFloat(d[1]) : 0,
      movesLeft: m ? parseFloat(m[1]) : 0,
      q: q ? parseFloat(q[1]) : 0,
    };
  }

  /**
   * @public
   * @static
   * @method
   * @param {string} output
   * @return {IEngineOption|null}
   */
  public static parseOption(output: string): IEngineOption | null {
    // `option name <id> type <t> [default <x>] [min <x>] [max <x>] [var <x>]*`:
    // the name and values may contain spaces, so a field runs to the next
    // keyword that can start a field for this type, or to the end of the line.
    const head = output.match(/^\s*option\s+name\s+(.+?)\s+type\s+(\S+)(.*)$/);
    if (head === null) {
      return null;
    }
    const [, name, type, rest] = head;

    const fields: { key: string; value: string }[] = [];
    if (type === "string") {
      // A string has only a default, so everything after it is the value,
      // even words like min, max or var.
      const m = rest.match(/^\s+default(?:\s(.*))?$/);
      if (m !== null) fields.push({ key: "default", value: m[1] ?? "" });
    } else {
      const keywords =
        type === "spin"
          ? ["default", "min", "max"]
          : type === "combo"
            ? ["default", "var"]
            : type === "check"
              ? ["default"]
              : type === "button"
                ? []
                : ["default", "min", "max", "var"];
      if (keywords.length) {
        const re = new RegExp(`\\s(${keywords.join("|")})(?=\\s|$)`, "g");
        const marks = [...rest.matchAll(re)];
        marks.forEach((mark, i) => {
          const from = mark.index! + mark[0].length;
          const to = i + 1 < marks.length ? marks[i + 1].index! : rest.length;
          fields.push({
            key: mark[1],
            value: rest.slice(from, to).replace(/^\s/, ""),
          });
        });
      }
    }

    // Trailing spaces are line noise, never part of a value.
    const values = (key: string) =>
      fields.filter((f) => f.key === key).map((f) => f.value.trimEnd());
    const first = (key: string) => values(key).find((v) => v !== "") ?? null;
    const def = first("default");
    const vars = values("var").filter((v) => v !== "");

    return {
      name,
      type,
      // UCI sends `<empty>` as the empty-string sentinel; `null` means no default given
      default: def === "<empty>" ? "" : def,
      vars: vars.length ? vars : null,
      min: first("min"),
      max: first("max"),
    };
  }
}
