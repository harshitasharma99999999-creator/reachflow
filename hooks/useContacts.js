// Contacts data hook
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { getContacts, addContact, updateContact, deleteContact, bulkAddContacts } from '@/lib/firestore';

export function useContacts() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContacts = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await getContacts(user.uid);
      setContacts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const add = async (contact) => {
    await addContact(user.uid, contact);
    await fetchContacts();
  };

  const update = async (id, data) => {
    await updateContact(user.uid, id, data);
    await fetchContacts();
  };

  const remove = async (id) => {
    await deleteContact(user.uid, id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const bulkAdd = async (contactList) => {
    await bulkAddContacts(user.uid, contactList);
    await fetchContacts();
  };

  return { contacts, loading, error, add, update, remove, bulkAdd, refetch: fetchContacts };
}
