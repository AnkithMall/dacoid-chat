// actionHandlers.js
const actionHandlers = {
    'insert-message': (message) => {
        // Add your logic to handle the 'insert-message' action
        /*
        1. Insert Message in the input field
        */
       if (typeof message.msg === 'string') {
            console.log("Inserting message:", message.msg);
            setSendMessage((prev) => prev + message.msg); // Append or replace as needed
        } else {
            console.warn('Message to insert is not a string:', message.msg);
        }
    },
    'ai-generated': (message) => {
        console.log("Updating thread:", message.thread);
        // Add your logic to handle the 'update-thread' action
    },
    'api-call': (message) => {
        console.log("Deleting message:", message.msg);
        // Add your logic to handle the 'delete-message' action
    },
    // Add more handlers as needed
};

export const handleAction = (message) => {
    const handler = actionHandlers[message.action_type];
    if (handler) {
        handler(message);
    } else {
        console.warn(`No handler found for action type: ${message.action_type}`);
    }
};
