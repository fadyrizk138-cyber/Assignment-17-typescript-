import { EventEmitter } from 'node:events';

export const emailEvent = new EventEmitter();

emailEvent.on("sendEmail", async (fn: () => Promise<void> | void) => {
    try {
        await fn();
    } catch (error) {
        console.log(`Fail in email event ${error}`);
    }
});