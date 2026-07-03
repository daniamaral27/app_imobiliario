import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  updateDoc 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";
import { PROPERTIES, BUYER_LEADS } from "./data";
import { Property, BuyerLead } from "./types";

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
export const auth = getAuth(app);

const PROPERTIES_COLLECTION = "properties";
const LEADS_COLLECTION = "leads";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Fetch all properties from Firestore. If the collection is empty,
 * seed it with the default PROPERTIES from data.ts and return them.
 */
export async function getProperties(): Promise<Property[]> {
  try {
    const querySnapshot = await getDocs(collection(db, PROPERTIES_COLLECTION));
    if (!querySnapshot.empty) {
      const items: Property[] = [];
      let needsReseed = false;
      querySnapshot.forEach((docSnap) => {
        const prop = docSnap.data() as Property;
        if (
          prop.title.includes("Mansão") ||
          prop.title.includes("Apartamento Premium") ||
          prop.title.includes("Cobertura Duplex") ||
          prop.title.includes("Terreno Plano") ||
          prop.title.includes("Magnífica Chácara")
        ) {
          needsReseed = true;
        }
        items.push(prop);
      });

      if (needsReseed) {
        console.log("Old mock properties detected in Firestore. Overwriting with Facebook Marketplace listings...");
        for (const prop of PROPERTIES) {
          await setDoc(doc(db, PROPERTIES_COLLECTION, prop.id), prop);
        }
        return PROPERTIES;
      }

      return items.sort((a, b) => a.id.localeCompare(b.id));
    }

    // Seed properties
    console.log("Seeding properties to Firestore...");
    for (const prop of PROPERTIES) {
      try {
        await setDoc(doc(db, PROPERTIES_COLLECTION, prop.id), prop);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `${PROPERTIES_COLLECTION}/${prop.id}`);
      }
    }
    return PROPERTIES;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PROPERTIES_COLLECTION);
    return PROPERTIES; // Fallback to memory if handleFirestoreError didn't crash or as backup
  }
}

/**
 * Update the official URL of a property in Firestore.
 */
export async function updatePropertyOfficialUrl(propertyId: string, url: string): Promise<void> {
  const path = `${PROPERTIES_COLLECTION}/${propertyId}`;
  try {
    const docRef = doc(db, PROPERTIES_COLLECTION, propertyId);
    await updateDoc(docRef, { officialUrl: url });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Fetch all buyer leads from Firestore. If the collection is empty,
 * seed it with the default BUYER_LEADS from data.ts and return them.
 */
export async function getBuyerLeads(): Promise<BuyerLead[]> {
  try {
    const querySnapshot = await getDocs(collection(db, LEADS_COLLECTION));
    if (!querySnapshot.empty) {
      const items: BuyerLead[] = [];
      let needsReseed = false;
      querySnapshot.forEach((docSnap) => {
        const lead = docSnap.data() as BuyerLead;
        if (lead.id === "lead-g1" && lead.targetPropertyType === "APARTAMENTO") {
          needsReseed = true;
        }
        items.push(lead);
      });

      if (needsReseed) {
        console.log("Old mock leads detected in Firestore. Overwriting with matching Facebook Marketplace search leads...");
        for (const lead of BUYER_LEADS) {
          await setDoc(doc(db, LEADS_COLLECTION, lead.id), lead);
        }
        return BUYER_LEADS.filter((lead) => lead.source === "google");
      }

      return items
        .filter((lead) => lead.source === "google")
        .sort((a, b) => a.id.localeCompare(b.id));
    }

    // Seed leads
    console.log("Seeding buyer leads to Firestore...");
    for (const lead of BUYER_LEADS) {
      try {
        await setDoc(doc(db, LEADS_COLLECTION, lead.id), lead);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `${LEADS_COLLECTION}/${lead.id}`);
      }
    }
    return BUYER_LEADS.filter((lead) => lead.source === "google");
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, LEADS_COLLECTION);
    return BUYER_LEADS.filter((lead) => lead.source === "google"); // Fallback to memory
  }
}

/**
 * Update the status of a lead in Firestore.
 */
export async function updateLeadStatus(leadId: string, status: BuyerLead["status"]): Promise<void> {
  const path = `${LEADS_COLLECTION}/${leadId}`;
  try {
    const docRef = doc(db, LEADS_COLLECTION, leadId);
    await updateDoc(docRef, { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

