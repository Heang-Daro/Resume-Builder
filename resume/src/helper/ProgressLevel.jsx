const ProgressLevel = ({ progress = 0 }) => {
  let levelText = 'Beginner'
  let textColor = 'text-blue-600 bg-blue-50 border-blue-100'

  if (progress >= 90) {
    levelText = 'Native / Bilingual'
    textColor = 'text-emerald-700 bg-emerald-50 border-emerald-100'
  } else if (progress >= 75) {
    levelText = 'Full Professional / Fluent'
    textColor = 'text-teal-700 bg-teal-50 border-teal-100'
  } else if (progress >= 50) {
    levelText = 'Advanced / Professional'
    textColor = 'text-slate-700 bg-slate-50 border-slate-100'
  } else if (progress >= 25) {
    levelText = 'Intermediate / Conversational'
    textColor = 'text-amber-700 bg-amber-50 border-amber-100'
  } else {
    levelText = 'Beginner / Elementary'
    textColor = 'text-gray-600 bg-gray-50 border-gray-100'
  }

  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border shrink-0 ${textColor}`}>
      {levelText} ({progress}%)
    </span>
  )
}
export default ProgressLevel