const ROTOR_SLOTS = ['I', 'II', 'III']
const LAMP_ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNM']
const PLUGS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']

export function MachineOverview() {
  return (
    <section className="machine-overview" id="machine-overview" aria-labelledby="machine-overview-title">
      <div className="machine-overview__heading">
        <div>
          <p className="machine-overview__kicker">02 / MACHINE LAYOUT</p>
          <h2 id="machine-overview-title">機械の全体構造</h2>
        </div>
        <p className="machine-overview__intro">
          Enigma I の正面を、上から下へ見ていきます。図の下にある説明は、画面を見なくても部品の位置と役割をたどれるようにしています。
        </p>
      </div>

      <div className="machine-overview__body">
        <figure className="machine-overview__figure">
          <div className="machine-overview__case" aria-hidden="true">
            <div className="machine-overview__case-label">ENIGMA I · FRONT PANEL</div>

            <div className="machine-overview__rotor-window">
              <span className="machine-overview__part-label">ROTOR WINDOWS</span>
              <div className="machine-overview__rotors">
                {ROTOR_SLOTS.map((rotor, index) => (
                  <div className="machine-overview__rotor" key={rotor}>
                    <small>{index === 0 ? 'LEFT' : index === 1 ? 'MIDDLE' : 'RIGHT'}</small>
                    <strong>{rotor}</strong>
                    <span>{index === 0 ? 'A' : index === 1 ? 'B' : 'C'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="machine-overview__panel machine-overview__panel--lampboard">
              <span className="machine-overview__part-label">LAMPBOARD</span>
              <div className="machine-overview__letter-grid">
                {LAMP_ROWS.flatMap((row) => [...row]).map((letter) => (
                  <span key={`lamp-${letter}`}>{letter}</span>
                ))}
              </div>
            </div>

            <div className="machine-overview__panel machine-overview__panel--keyboard">
              <span className="machine-overview__part-label">KEYBOARD</span>
              <div className="machine-overview__key-rows">
                {LAMP_ROWS.map((row) => (
                  <div key={`key-${row}`}>
                    {[...row].map((letter) => <span key={`key-${letter}`}>{letter}</span>)}
                  </div>
                ))}
              </div>
            </div>

            <div className="machine-overview__panel machine-overview__panel--plugboard">
              <span className="machine-overview__part-label">STECKERBRETT</span>
              <div className="machine-overview__plugs">
                {PLUGS.map((plug) => <span key={`plug-${plug}`}>{plug}</span>)}
              </div>
            </div>
          </div>
          <figcaption>
            Enigma I の正面模型。ローター窓が最上部、ランプ盤がキーボードの上、プラグボードが最下部にあります。
          </figcaption>
        </figure>

        <div className="machine-overview__reading">
          <p className="machine-overview__reading-label">POSITION / 位置関係</p>
          <ol>
            <li>
              <strong>ローター窓 <span>(rotor windows)</span></strong>
              <p>筐体の最上部に3つの窓が並びます。表示される文字が、キー入力ごとのローター位置です。</p>
            </li>
            <li>
              <strong>ランプ盤 <span>(lampboard)</span></strong>
              <p>ローター窓の下、キーボードの上にあります。変換後の文字のランプだけが点灯します。</p>
            </li>
            <li>
              <strong>キーボード <span>(keyboard)</span></strong>
              <p>ランプ盤の下にある QWERTZ 配列のキーです。キーを押すと、先に右ローターが一段進みます。</p>
            </li>
            <li>
              <strong>プラグボード／接続盤 <span>(plugboard / Steckerbrett)</span></strong>
              <p>正面の最下部にあり、入力側と出力側の信号を交換する配線盤です。</p>
            </li>
          </ol>

          <div className="machine-overview__signal-path" aria-label="信号の経路">
            <p>信号の経路</p>
            <span>キー</span><b aria-hidden="true">→</b><span>プラグボード</span><b aria-hidden="true">→</b>
            <span>ローター</span><b aria-hidden="true">→</b><span>反転ローター (reflector)</span>
            <b aria-hidden="true">→</b><span>ローター</span><b aria-hidden="true">→</b><span>ランプ盤</span>
          </div>
        </div>
      </div>
    </section>
  )
}
