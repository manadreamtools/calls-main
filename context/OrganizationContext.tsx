import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Organization, User } from '../types';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { useApp } from './AppContext';

interface OrganizationContextType {
    currentOrg: Organization | null;
    orgLoading: boolean;
    createOrganization: (name: string) => Promise<void>;
    joinOrganization: (orgId: string) => Promise<void>;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export const OrganizationProvider = ({ children }: { children: ReactNode }) => {
    const { currentUser, setCurrentUser } = useApp();
    const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
    const [orgLoading, setOrgLoading] = useState(true);

    useEffect(() => {
        const loadOrg = async () => {
            if (!currentUser?.organizationId) {
                setOrgLoading(false);
                setCurrentOrg(null);
                return;
            }

            try {
                const orgDoc = await getDoc(doc(db, "organizations", currentUser.organizationId));
                if (orgDoc.exists()) {
                    setCurrentOrg({ id: orgDoc.id, ...orgDoc.data() } as Organization);
                } else {
                    console.error("Org ID on user but no Org found");
                    setCurrentOrg(null);
                }
            } catch (e) {
                console.error("Failed to load org", e);
            } finally {
                setOrgLoading(false);
            }
        };

        loadOrg();
    }, [currentUser]);

    const createOrganization = async (name: string) => {
        if (!currentUser) return;
        const orgId = `org-${Date.now()}`;
        const newOrg: Organization = {
            id: orgId,
            name,
            ownerId: currentUser.uid,
            createdAt: new Date().toISOString(),
            subscriptionPlan: 'free'
        };

        await setDoc(doc(db, "organizations", orgId), newOrg);

        // Update User
        await setDoc(doc(db, "users", currentUser.uid), {
            ...currentUser,
            organizationId: orgId,
            role: 'Admin' // Creator is always Admin
        }, { merge: true });

        // Force reload user/org
        setCurrentOrg(newOrg);
        // Note: AppContext should allow us to refresh user, but for now we manually update local state if possible
        // Ideally AppContext listens to User changes.
    };

    const joinOrganization = async (orgId: string) => {
        // Placeholder for invite logic
    };

    return (
        <OrganizationContext.Provider value={{ currentOrg, orgLoading, createOrganization, joinOrganization }}>
            {children}
        </OrganizationContext.Provider>
    );
};

export const useOrg = () => {
    const context = useContext(OrganizationContext);
    if (context === undefined) {
        throw new Error('useOrg must be used within an OrganizationProvider');
    }
    return context;
};
