import PropTypes from "prop-types";

import AppShell from "./AppShell";
import PageContainer from "./PageContainer";

const PlaceholderPage = ({ title, description }) => {
  return (
    <AppShell>
      <PageContainer>
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <div className="w-full max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
              STREAM-LITE
            </p>

            <h1 className="mt-3 text-3xl font-semibold theme-text">{title}</h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 theme-text-secondary">
              {description}
            </p>

            <div className="mx-auto mt-8 h-px w-24 theme-divider" />
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
};

PlaceholderPage.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
};

export default PlaceholderPage;
