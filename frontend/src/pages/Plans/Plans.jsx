import {
  FiAward,
  FiCheck,
  FiDownload,
  FiPlay,
  FiPlayCircle,
  FiStar,
  FiUsers,
  FiX,
  FiZap,
} from "react-icons/fi";
import { motion } from "framer-motion";

import { useEffect, useState } from "react";

import api from "../../services/api";

import AppShell from "../../components/layout/AppShell";
import PageContainer from "../../components/layout/PageContainer";

import "./Plans.css";

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const getPlanId = (planName) => {
  const planIds = {
    Free: 1,
    Bronze: 2,
    Silver: 3,
    Gold: 4,
  };

  return planIds[planName];
};

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "Forever",
    icon: FiPlayCircle,
    accent: "#8B8B8B",
    description: "Everything you need to start watching.",
    features: [
      { text: "1 download per day", included: true },
      { text: "Standard playback", included: true },
      { text: "Supported video platforms", included: true },
      { text: "Watch Party", included: false },
      { text: "Upload local video", included: false },
    ],
    button: "Current plan",
  },
  {
    name: "Bronze",
    price: "₹99",
    period: "/ month",
    icon: FiZap,
    accent: "#C50036",
    description: "More downloads for regular viewers.",
    features: [
      { text: "5 downloads", included: true },
      { text: "Standard playback", included: true },
      { text: "Supported video platforms", included: true },
      { text: "Watch Party", included: true },
      { text: "Upload local video", included: true },
    ],
    button: "Upgrade",
  },
  {
    name: "Silver",
    price: "₹199",
    period: "/ month",
    icon: FiStar,
    accent: "#155EE4",
    description: "More freedom for everyday watching.",
    features: [
      { text: "10 downloads", included: true },
      { text: "Standard playback", included: true },
      { text: "Supported video platforms", included: true },
      { text: "Watch Party", included: true },
      { text: "Upload local video", included: true },
    ],
    button: "Upgrade",
  },
  {
    name: "Gold",
    price: "₹399",
    period: "/ month",
    icon: FiAward,
    accent: "#FFEA66",
    description: "Maximum value for heavy users.",
    recommended: true,
    features: [
      { text: "50 downloads", included: true },
      { text: "Standard playback", included: true },
      { text: "Supported video platforms", included: true },
      { text: "Watch Party", included: true },
      { text: "Upload local video", included: true },
    ],
    button: "Upgrade",
  },
];

const Plans = () => {
  const [currentPlanId, setCurrentPlanId] = useState(1);
  const [planLoading, setPlanLoading] = useState(true);

  const [planToast, setPlanToast] = useState(false);

  const handlePlanClick = async (plan) => {
    if (getPlanId(plan.name) === currentPlanId) {
      return;
    }

    try {
      const razorpayLoaded = await loadRazorpay();

      if (!razorpayLoaded) {
        console.error("Razorpay Checkout failed to load.");
        return;
      }

      const response = await api.post("/payments/create-order", {
        plan: plan.name,
      });

      const { order, keyId } = response.data;

      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Stream-Lite",
        description: `${plan.name} Plan`,
        order_id: order.id,

        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await api.post(
              "/payments/verify",
              paymentResponse,
            );

            if (verifyResponse.data?.success) {
              setCurrentPlanId(verifyResponse.data.planId);

              setPlanToast(true);
            }
          } catch (error) {
            console.error("Payment verification error:", error);
          }
        },

        modal: {
          ondismiss: () => {
            console.log("Payment cancelled.");
          },
        },

        theme: {
          color: plan.accent,
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.open();
    } catch (error) {
      console.error("Razorpay checkout error:", error);
    }
  };

  useEffect(() => {
    if (!planToast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setPlanToast(false);
    }, 3000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [planToast]);

  useEffect(() => {
    const loadCurrentPlan = async () => {
      try {
        const response = await api.get("/profile/preferences");

        const planId = response.data?.preferences?.plan_id;

        setCurrentPlanId(planId || 1);
      } catch (error) {
        console.error("Unable to load current plan:", error);
      } finally {
        setPlanLoading(false);
      }
    };

    loadCurrentPlan();
  }, []);

  return (
    <AppShell>
      <PageContainer className="pb-28 md:pb-10">
        <section className="plans-page">
          <div className="plans-heading">
            <span className="plans-kicker">STREAM-LITE PLANS</span>

            <h1>Choose a plan</h1>

            <p>Watch more, download more, and unlock premium features.</p>
          </div>

          <div className="plans-grid">
            {plans.map((plan, index) => {
              const PlanIcon = plan.icon;
              const isCurrentPlan = currentPlanId === getPlanId(plan.name);

              return (
                <motion.article
                  key={plan.name}
                  initial={{
                    opacity: 0,
                    y: 18,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: index * 0.08,
                    duration: 0.35,
                  }}
                  className={`
                    plan-card
                    ${plan.recommended ? "plan-card-recommended" : ""}
                  `}
                  style={{
                    "--plan-accent": plan.accent,
                  }}
                >
                  {plan.recommended && (
                    <div className="plan-badge">Recommended</div>
                  )}

                  <div className="plan-icon-area">
                    <div className="plan-icon-circle">
                      <div className="plan-icon-inner">
                        <PlanIcon
                          size={40}
                          strokeWidth={2.2}
                          color={plan.accent}
                          style={{
                            display: "block",
                            stroke: plan.accent,
                            color: plan.accent,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="plan-price-area">
                    <h2>{plan.name}</h2>

                    <div className="plan-price">{plan.price}</div>

                    <span className="plan-period">{plan.period}</span>

                    <p>{plan.description}</p>
                  </div>

                  <ul className="plan-features">
                    {plan.features.map((feature) => (
                      <li
                        key={feature.text}
                        className={feature.included ? "included" : "excluded"}
                      >
                        <span className="feature-icon">
                          {feature.included ? (
                            <FiCheck size={14} />
                          ) : (
                            <FiX size={14} />
                          )}
                        </span>

                        <span>{feature.text}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="plan-button-wrap">
                    <button
                      type="button"
                      disabled={planLoading || isCurrentPlan}
                      onClick={() => handlePlanClick(plan)}
                      className={`
                                  plan-button
                                  ${isCurrentPlan ? "plan-button-current" : ""}
                                `}
                    >
                      {planLoading
                        ? "Loading..."
                        : isCurrentPlan
                          ? "Current plan"
                          : "Upgrade"}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>

          <div className="plans-note">
            <div>
              <FiDownload size={17} />
              <span>Download limits reset according to your plan.</span>
            </div>

            <div>
              <FiPlay size={17} />
              <span>
                Playback quality depends on the available video source.
              </span>
            </div>

            <div>
              <FiUsers size={17} />
              <span>Premium features unlock after a successful upgrade.</span>
            </div>
          </div>
        </section>
        {planToast && (
          <div className="plan-toast">
            <div className="plan-toast-border">
              <div className="plan-toast-content">
                <FiCheck size={16} />

                <span>Plan upgraded successfully</span>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
};

export default Plans;
