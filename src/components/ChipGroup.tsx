interface ChipGroupProps<T extends string> {
  label: string
  /** 라벨 옆에 작게 붙는 설명 */
  hint?: string
  /** 고를 수 있는 값들 */
  options: readonly T[]
  /** 값 앞에 붙일 이모지 */
  emoji: Record<T, string>
  selected: T | null
  onSelect: (value: T | null) => void
  /** true면 '상관없어요' 버튼을 맨 앞에 붙인다 */
  allowNone?: boolean
}

/**
 * 기분 / 상황 / 연령대를 고르는 알약 버튼 묶음.
 * 셋이 같은 모양을 쓰기 때문에 컴포넌트 하나로 함께 쓴다.
 */
export function ChipGroup<T extends string>({
  label,
  hint,
  options,
  emoji,
  selected,
  onSelect,
  allowNone = false,
}: ChipGroupProps<T>) {
  return (
    <fieldset className="chip-group">
      <legend className="chip-group__label">
        {label}
        {hint && <span className="chip-group__optional">{hint}</span>}
      </legend>

      <div className="chip-group__list">
        {allowNone && (
          <button
            type="button"
            className={`chip${selected === null ? ' chip--selected' : ''}`}
            aria-pressed={selected === null}
            onClick={() => onSelect(null)}
          >
            상관없어요
          </button>
        )}

        {options.map((option) => {
          const isSelected = selected === option
          return (
            <button
              key={option}
              type="button"
              className={`chip${isSelected ? ' chip--selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(option)}
            >
              <span className="chip__emoji" aria-hidden="true">
                {emoji[option]}
              </span>
              {option}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
