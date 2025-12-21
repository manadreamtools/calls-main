import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Organization, Invite } from '../types';
import { db, auth } from '../firebase';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { useApp } from './AppContext';

interface OrganizationContextType {
    currentOrg: Organization | null;
    orgLoading: boolean;
    createOrganization: (name: string) => Promise<void>;
    joinOrganization: (inviteCode: string) => Promise<void>;
    createInvite: () => Promise<string>;
    joinOrganizationByCode: (code: string) => Promise<boolean>;
    checkCanAddAgent: () => Promise<{ allowed: boolean; reason?: string }>;
    checkCanAddLead: () => Promise<{ allowed: boolean; reason?: string }>;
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

        // Create Org
        await setDoc(doc(db, "organizations", orgId), newOrg);

        // Update Creator
        await setDoc(doc(db, "users", currentUser.uid), {
            ...currentUser,
            organizationId: orgId,
            role: 'Admin'
        }, { merge: true });

        setCurrentOrg(newOrg);
        // Note: AppContext should allow us to refresh user, but for now we manually update local state if possible
        // Ideally AppContext listens to User changes.
    };

    const createInvite = async () => {
        if (!currentUser || !currentOrg) throw new Error("No Org");

        // Simple code generation
        const code = Math.random().toString(36).substring(2, 10).toUpperCase();
        const inviteId = `inv-${Date.now()}`;

        const newInvite: any = { // Using any to bypass strict Invite type check if simpler, or import Invite
            id: inviteId,
            organizationId: currentOrg.id,
            organizationName: currentOrg.name,
            code,
            role: 'Agent',
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
            usedCount: 0,
            createdBy: currentUser.uid,
            status: 'active'
        };

        await setDoc(doc(db, "invites", inviteId), newInvite);
        return code;
    };

    const joinOrganizationByCode = async (code: string) => {
        if (!currentUser) return false;

        // Find invite by code
        const q = query(collection(db, "invites"), where("code", "==", code), where("status", "==", "active"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) throw new Error("Invalid or expired code");

        const inviteDoc = snapshot.docs[0];
        const invite = inviteDoc.data();

        // Check expiration
        if (new Date(invite.expiresAt) < new Date()) {
            throw new Error("Invite code expired");
        }

        // Assign User to Org
        await setDoc(doc(db, "users", currentUser.uid), {
            ...currentUser,
            organizationId: invite.organizationId,
            role: invite.role
        }, { merge: true });

        // Update Invite usage
        await setDoc(doc(db, "invites", invite.id), {
            usedCount: (invite.usedCount || 0) + 1
        }, { merge: true });

        // Refresh Org State
        const orgDoc = await getDoc(doc(db, "organizations", invite.organizationId));
        if (orgDoc.exists()) {
            setCurrentOrg(orgDoc.data() as Organization);
        }

        return true;
    };

    const checkCanAddAgent = async (): Promise<{ allowed: boolean; reason?: string }> => {
        if (!currentOrg) return { allowed: false, reason: "No organization" };

        // Pro plan has no limits
        if (currentOrg.subscriptionPlan === 'pro') {
            return { allowed: true };
        }

        // Free plan: max 5 agents
        const usersQuery = query(
            collection(db, "users"),
            where("organizationId", "==", currentOrg.id)
        );
        const snapshot = await getDocs(usersQuery);

        if (snapshot.size >= 5) {
            return {
                allowed: false,
                reason: "Free plan limited to 5 agents. Upgrade to Pro for unlimited agents."
            };
        }

        return { allowed: true };
    };

    const checkCanAddLead = async (): Promise<{ allowed: boolean; reason?: string }> => {
        if (!currentOrg) return { allowed: false, reason: "No organization" };

        // Pro plan has no limits
        if (currentOrg.subscriptionPlan === 'pro') {
            return { allowed: true };
        }

        // Free plan: max 100 leads
        const leadsQuery = query(
            collection(db, "leads"),
            where("organizationId", "==", currentOrg.id)
        );
        const snapshot = await getDocs(leadsQuery);

        if (snapshot.size >= 100) {
            return {
                allowed: false,
                reason: "Free plan limited to 100 leads. Upgrade to Pro for unlimited leads."
            };
        }

        return { allowed: true };
    };

    return (
        <OrganizationContext.Provider value={{ currentOrg, orgLoading, createOrganization, createInvite, joinOrganizationByCode, checkCanAddAgent, checkCanAddLead }}>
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
