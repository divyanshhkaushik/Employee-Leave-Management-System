const SuccessPopup = ({
  open,
  title = 'Success',
  message,
  buttonText = 'Continue',
  onButtonClick,
}) => {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263E32]/50 px-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-popup-title"
    >
      <div className="w-full max-w-md rounded-[24px] border border-[#E4E9E5] bg-white p-8 text-center shadow-[0_24px_80px_rgba(38,62,50,0.25)]">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 ring-8 ring-green-50">
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-green-600"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h2 id="success-popup-title" className="mt-6 text-2xl font-bold text-[#263E32]">
          {title}
        </h2>

        {message && (
          <p className="mt-2 text-sm leading-6 text-[#52665B]">
            {message}
          </p>
        )}

        <button
          type="button"
          onClick={onButtonClick}
          className="mt-7 h-12 w-full rounded-xl bg-[#284F3E] text-sm font-bold text-white shadow-[0_10px_24px_rgba(40,79,62,0.18)] transition hover:bg-[#1F4032] focus:outline-none focus:ring-4 focus:ring-[#284F3E]/20"
        >
          {buttonText}
        </button>
      </div>
    </div>
  )
}

export default SuccessPopup
