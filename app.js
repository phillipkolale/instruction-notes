// Initialization configuration keys link parameters
const firebaseConfig = {
    apiKey: "YOUR_LIVE_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Set up today's date automatically on screen configuration load
document.getElementById('intake-date').valueAsDate = new Date();

/**
 * PRINT HANDLING ROUTINE
 * Makes the signature section temporarily visible in the UI before opening the browser's 
 * print window, mimicking exactly how it will look on standard A4 paper.
 */
document.getElementById('print-btn').addEventListener('click', () => {
    const sigArea = document.getElementById('sig-container');
    
    // Explicitly show signature line context blocks for preview context
    sigArea.style.display = 'grid';
    
    // Open system print layout window frame
    window.print();
    
    // Hide it again on browser display frames post print execution
    setTimeout(() => {
        sigArea.style.display = 'none';
    }, 1000);
});

/**
 * DATA SUBMISSION HANDLING
 * Stores the form data directly in the central Firestore database.
 */
document.getElementById('intake-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const saveBtn = document.getElementById('save-btn');
    saveBtn.innerText = "Saving Matter Record...";
    saveBtn.disabled = true;

    // Collect field maps parameters 
    const clientPayload = {
        dateCreated: document.getElementById('intake-date').value,
        primary_contact_name: document.getElementById('client-name').value,
        idNumber: document.getElementById('id-number').value,
        email: `${document.getElementById('id-number').value}@firm-intake.internal`, // Placeholder until email field added
        phone: document.getElementById('phone-number').value,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    };

    try {
        // 1. Create client primary structural account container
        const clientRef = await db.collection('clients').add(clientPayload);

        // 2. Nest the operational Matter layout brief directly inside the client document subcollection
        await clientRef.collection('matters').add({
            title: `Instruction: ${clientPayload.primary_contact_name} - ${clientPayload.idNumber}`,
            instructionStartDate: document.getElementById('instruction-start').value,
            instructionEndDate: document.getElementById('instruction-end').value,
            natureOfTask: document.getElementById('nature-task').value,
            status: "active", // Puts it directly onto the Assigned Lawyers' activity pipelines
            legalDisclaimerBinding: "1/3 deposit upfront required. Withdrawal fine established at Ksh 50,000.00 flat fee parameters.",
            assigned_lawyers: [] // Managing partner will assign users via administrative dashboard later
        });

        alert("Success! Case file registered securely. Feel free to print the physical copy for physical execution signatures.");
        document.getElementById('intake-form').reset();
        document.getElementById('intake-date').valueAsDate = new Date();

    } catch (error) {
        console.error("Database pipeline disruption error:", error);
        alert(`Write operation blocked: ${error.message}`);
    } finally {
        saveBtn.innerText = "Save & Register File";
        saveBtn.disabled = false;
    }
});