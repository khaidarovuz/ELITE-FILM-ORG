import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

async function wipeMovies() {
  console.log('Connecting to Firebase Firestore...');
  const app = initializeApp({
    projectId: firebaseConfig.projectId,
    appId: firebaseConfig.appId,
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
  });

  const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : getFirestore(app);

  const moviesRef = collection(db, 'movies');
  const snap = await getDocs(moviesRef);

  console.log(`Found ${snap.docs.length} movies in Firestore 'movies' collection.`);

  let deletedCount = 0;
  for (const docSnap of snap.docs) {
    console.log(`Deleting movie: ${docSnap.id} - ${docSnap.data().title || 'Untitled'}`);
    await deleteDoc(doc(db, 'movies', docSnap.id));
    deletedCount++;
  }

  console.log(`Successfully deleted ${deletedCount} movies from Firestore!`);
  process.exit(0);
}

wipeMovies().catch((err) => {
  console.error('Error wiping movies:', err);
  process.exit(1);
});
