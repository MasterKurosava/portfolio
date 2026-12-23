/**
 * The first moment: three toy blocks hop on the paint of the first screen while the 3D gets ready,
 * and a line fills with the real loading progress (Diorama's assets wave, written to `--p` by
 * DioramaStart). It is rendered by the server, so it covers the page from the first paint, and
 * `<html data-loading>` holds the scroll meanwhile. Then it fades and the letters of the name drop
 * onto the same colour. Without a script it leaves on its own (CSS).
 */
export function Loader() {
  return (
    <div className="loader" data-loader aria-hidden>
      <div className="loader-blocks">
        <span />
        <span />
        <span />
      </div>
      <div className="loader-line">
        <span />
      </div>
    </div>
  );
}
