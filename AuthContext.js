import { getDoc } from "firebase/firestore";

async function fetchUserProfile(docRef, retries = 3, delay = 1000) {
  try {
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.error("No such document!");
    }
  } catch (error) {
    if (error.message.includes("client is offline") && retries > 0) {
      console.error("Client is offline. Retrying...");
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchUserProfile(docRef, retries - 1, delay);
    } else {
      console.error("Error fetching user profile:", error);
    }
  }
}
