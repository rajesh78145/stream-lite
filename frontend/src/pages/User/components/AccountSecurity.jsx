import { useState } from "react";
import { FiChevronRight, FiLogOut, FiShield } from "react-icons/fi";

const AccountSecurity = ({ onLogout }) => {
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-5 overflow-hidden rounded-2xl border theme-border theme-surface">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="
          profile-focus-reset
          profile-setting-row
          flex
          w-full
          items-center
          justify-between
          gap-3
          p-5
          text-left
          transition
          duration-200
          hover:bg-black/3
          dark:hover:bg-white/2.5
          sm:p-6
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#155EE4]/[0.07] text-[#155EE4]">
            <FiShield size={18} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-semibold">Account & Security</h2>

            <p className="mt-1 truncate text-sm theme-text-secondary">
              Manage your account access and security.
            </p>
          </div>
        </div>

        <FiChevronRight
          size={20}
          className="profile-chevron shrink-0 theme-text-secondary"
          data-open={open}
        />
      </button>

      <div className="profile-accordion-content" data-open={open}>
        <div className="profile-accordion-inner">
          <div className="p-3 sm:p-4">
            <button
              type="button"
              onClick={onLogout}
              className="
                profile-focus-reset
                flex
                w-full
                items-center
                gap-3
                rounded-xl
                border
                border-[#C50036]/30
                bg-[#C50036]/4
                px-4
                py-3
                text-left
                text-sm
                font-medium
                text-[#C50036]
                transition
                duration-200
                hover:border-[#C50036]/50
                hover:bg-[#C50036]/8
                active:scale-[0.99]
              "
            >
              <FiLogOut size={17} />

              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccountSecurity;
