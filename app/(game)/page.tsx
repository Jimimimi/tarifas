import { Game } from './game';

export default function Page() {
  return (
    <>
      <canvas id="view" />
      <div id="ui" />
      <Game />
    </>
  );
}
