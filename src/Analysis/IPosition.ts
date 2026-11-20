/**
 * The position to search: `fen`, then `moves` (UCI long algebraic, such as
 * `e2e4` or `e7e8q`) played from it. Sending the moves that led to a position,
 * rather than only its FEN, lets the engine see repetitions and anything else
 * it derives from the game so far.
 *
 * @interface IPosition
 * @module IPosition
 */
export interface IPosition {
  fen: string;
  moves?: string[];
}
