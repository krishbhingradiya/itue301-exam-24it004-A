const appointmentEvents = require('../events/appointmentEvents');

const REMINDER_DELAY_MS = 2000;
let isRegistered = false;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

if (!isRegistered) {
  appointmentEvents.on('appointment-booked', async (payload = {}) => {
    let appointmentNo = 'unknown';

    try {
      appointmentNo = payload?.appointmentNo || 'unknown';
      console.log(`[REMINDER] start - ${appointmentNo} - ${new Date().toISOString()}`);
      await delay(REMINDER_DELAY_MS);
      console.log(`[REMINDER] done - ${appointmentNo} - ${new Date().toISOString()}`);
    } catch (error) {
      console.error(`[REMINDER] error - ${appointmentNo} - ${error.message}`);
    }
  });

  isRegistered = true;
}

module.exports = appointmentEvents;
