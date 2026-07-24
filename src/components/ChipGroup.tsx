interface ChipGroupProps<T extends string> {
  label: string
  /** 고를 수 있는 값들 */
  options: readonly T[]
  /** 값 앞에 붙일 이모지 */
  emoji: Record<T, string>
  selected: T | null
  onSelect: (value: T) => void
}

/**
 * 기분 / 상황을 고르는 알약 버튼 묶음.
 * 기분과 상황이 같은 모양을 쓰기 때문에 컴포넌트 하나로 함께 쓴다.
 */
export function ChipGroup<T extends string>({
  label,
  options,
  emoji,
  selected,
  onSelect,
}: ChipGroupProps<T>) {
  return (
    <fieldset className="chip-group">
      <legend className="chip-group__label">{label}</legend>

      <div className="chip-group__list">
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
