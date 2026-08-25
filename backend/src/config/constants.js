// Hours a user must wait after a rejection before they can request access
// to the same subject again. Configurable via .env for testing/tuning.
const ACCESS_REQUEST_COOLDOWN_HOURS = Number(
  process.env.ACCESS_REQUEST_COOLDOWN_HOURS || 24
);

module.exports = { ACCESS_REQUEST_COOLDOWN_HOURS };
