import { MachineOverview } from './MachineOverview'

export interface EnigmaIntroductionProps {
  onTryLetter?: () => void
}

const LEARNING_POINTS = [
  ['機械を操作する', 'キー入力とローターの回転、ランプの点灯を観察します。'],
  ['信号経路を追う', 'プラグボード、ローター、反転ローターを通る順番を確認します。'],
  ['暗号化と復号を試す', '同じ設定へ戻すと、同じ機械で暗号文を元の文字列へ戻せます。'],
] as const

export function EnigmaIntroduction({ onTryLetter }: EnigmaIntroductionProps = {}) {
  return (
    <section className="enigma-introduction" aria-labelledby="enigma-introduction-title">
      <div className="enigma-introduction__inner">
        <div className="enigma-introduction__hero">
          <div className="enigma-introduction__copy">
            <p className="enigma-introduction__kicker">ENIGMA I / ELECTROMECHANICAL CIPHER MACHINE</p>
            <h1 id="enigma-introduction-title">暗号機の内側を、<em>回転する配線で</em>文字を別の文字へ変える。</h1>
            <p className="enigma-introduction__summary">
              Enigma は、第二次世界大戦期のドイツ軍で広く使われた電気機械式暗号機です。キーを押すとローター (rotor) が回転して信号の通り道を変えるため、同じ文字を押しても、毎回異なる文字へ変換され得ます。
            </p>

            <div className="enigma-introduction__actions" aria-label="学習を始める">
              <a className="enigma-introduction__cta enigma-introduction__cta--primary" href="#machine" onClick={onTryLetter}>
                <span>まず1文字試す</span><span aria-hidden="true">→</span>
              </a>
              <a className="enigma-introduction__cta" href="#learn">
                <span>仕組みから読む</span><span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <aside className="enigma-introduction__note" aria-label="このアプリで学べること">
            <p className="enigma-introduction__note-label">FIELD NOTES / 学習内容</p>
            <h2>このアプリで学べること</h2>
            <ul>
              {LEARNING_POINTS.map(([title, description], index) => (
                <li key={title}>
                  <span className="enigma-introduction__note-number" aria-hidden="true">0{index + 1}</span>
                  <div><strong>{title}</strong><p>{description}</p></div>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <MachineOverview />
      </div>
    </section>
  )
}
