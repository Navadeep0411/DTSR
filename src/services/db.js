import { db } from '../firebase';
import {
    collection,
    doc,
    setDoc,
    getDoc,
    addDoc,
    updateDoc,
    query,
    orderBy,
    onSnapshot
} from 'firebase/firestore';

export const UserService = {
    // Create or Update User Profile with Role
    createUserProfile: async (user, additionalData = {}) => {
        if (!user) return;
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);

        if (!snapshot.exists()) {
            const { email, displayName, photoURL } = user;
            try {
                await setDoc(userRef, {
                    uid: user.uid,
                    email,
                    displayName,
                    photoURL,
                    role: 'citizen', // Default role
                    createdAt: new Date().toISOString(),
                    ...additionalData
                });
            } catch (error) {
                console.error("Error creating user profile", error);
            }
        }
        return userRef;
    },

    getUserProfile: async (uid) => {
        const userRef = doc(db, 'users', uid);
        const snapshot = await getDoc(userRef);
        return snapshot.exists() ? snapshot.data() : null;
    },

    // Admin Helper to upgrade a user
    upgradeUserRole: async (uid, role, jurisdiction = {}) => {
        const userRef = doc(db, 'users', uid);
        await updateDoc(userRef, {
            role,      // 'admin'
            adminLevel: jurisdiction.level, // 'area', 'city', 'state'
            jurisdiction: jurisdiction.area // 'Sector 4', 'Bangalore', 'Karnataka'
        });
    }
};

export const ComplaintService = {
    // Add new complaint
    addComplaint: async (data) => {
        try {
            const docRef = await addDoc(collection(db, 'complaints'), {
                ...data,
                createdAt: new Date().toISOString(),
                status: 'pending',
                votes: 0,
                history: [
                    { status: 'pending', timestamp: new Date().toISOString(), note: 'Issue Reported' }
                ]
            });
            return docRef.id;
        } catch (error) {
            console.error("Error adding complaint", error);
            throw error;
        }
    },

    // Real-time listener for complaints
    subscribeToComplaints: (callback) => {
        let q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));

        // Basic filtering can be added here if indexing is set up
        // For now, we'll filter client-side for complex admin logic to avoid index errors during setup

        return onSnapshot(q, (snapshot) => {
            const complaints = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            callback(complaints);
        });
    },

    // Upvote
    voteComplaint: async (id, currentVotes) => {
        const complaintRef = doc(db, 'complaints', id);
        await updateDoc(complaintRef, {
            votes: (currentVotes || 0) + 1
        });
    },

    // Resolve
    resolveComplaint: async (id, imageUrl, resolverName) => {
        const complaintRef = doc(db, 'complaints', id);
        const timestamp = new Date().toISOString();

        // Note: For a real app, we'd fetch the current history first.
        // For simplicity/atomic updates, we might need a more complex update or arrayUnion
        const snapshot = await getDoc(complaintRef);
        const currentData = snapshot.data();
        const history = currentData.history || [];

        await updateDoc(complaintRef, {
            status: 'resolved',
            resolvedImage: imageUrl,
            resolvedAt: timestamp,
            history: [...history, {
                status: 'resolved',
                timestamp,
                note: `Resolved by Admin (${resolverName})`
            }]
        });
    },

    // Add Comment
    addComment: async (id, comment) => {
        const complaintRef = doc(db, 'complaints', id);
        const snapshot = await getDoc(complaintRef);
        const currentData = snapshot.data();
        const comments = currentData.comments || [];

        await updateDoc(complaintRef, {
            comments: [...comments, comment]
        });
    }
};

export const HelpService = {
    // Submit a help center question (viewable by area admins)
    submitQuestion: async (data) => {
        try {
            const docRef = await addDoc(collection(db, 'helpMessages'), {
                ...data,
                timestamp: new Date().toISOString(),
                status: 'open'
            });
            return docRef.id;
        } catch (error) {
            console.error('Error submitting help message', error);
            throw error;
        }
    }
};
