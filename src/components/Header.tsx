interface HeaderProps {
  /** 결과 화면일 때만 뒤로가기를 보여준다 */
  onBack?: () => void
}

export function Header({ onBack }: HeaderProps) {
  return (
    <header className="header">
      {onBack ? (
        <button className="header__back" onClick={onBack} aria-label="다시 고르기">
          ←
        </button>
      ) : (
        <span className="header__back header__back--hidden" aria-hidden="true" />
      )}

      <div className="header__title">
        <span className="header__logo" aria-hidden="true">
          ♪
        </span>
        <h1>오늘의 밴드</h1>
      </div>

      <span className="header__back header__back--hidden" aria-hidden="true" />
    </header>
  )
}
