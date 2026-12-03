import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Check, ShoppingCart } from 'lucide-react';
import {
  getLists,
  addList,
  updateList,
  deleteList,
  getItems,
  addItem,
  updateItem,
  deleteItem,
  toggleItemChecked,
  ShoppingList as DbList,
  ShoppingItem as DbItem
} from '../lib/localDb';

type ShoppingList = DbList;
type ShoppingItem = DbItem;
export default function ShoppingList() {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<ShoppingList | null>(null);
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);
  const [listName, setListName] = useState('');
  const [itemForm, setItemForm] = useState({ item_name: '', quantity: '' });

  useEffect(() => {
    // initial load
    fetchLists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedListId) {
      fetchItems(selectedListId);
    }
  }, [selectedListId]);

  const fetchLists = async () => {
    try {
      const data = await getLists();
      setLists(data || []);
      if (data && data.length > 0 && !selectedListId) {
        setSelectedListId(data[0].id);
      }
    } catch (e) {
      console.error('Error fetching lists:', e);
    }
  };

  const fetchItems = async (listId: string) => {
    try {
      const data = await getItems(listId);
      setItems(data || []);
    } catch (e) {
      console.error('Error fetching items:', e);
    }
  };

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingList) {
        await updateList(editingList.id, { name: listName });
      } else {
        const newList = await addList(listName);
        if (newList) setSelectedListId(newList.id);
      }
    } catch (e) {
      console.error('Error creating/updating list:', e);
    }

    fetchLists();
    closeListModal();
  };

  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedListId) return;
    try {
      if (editingItem) {
        await updateItem(editingItem.id, {
          item_name: itemForm.item_name,
          quantity: itemForm.quantity
        });
      } else {
        await addItem(selectedListId, {
          item_name: itemForm.item_name,
          quantity: itemForm.quantity
        });
      }
    } catch (e) {
      console.error('Error creating/updating item:', e);
    }

    fetchItems(selectedListId);
    closeItemModal();
  };

  const handleDeleteList = async (id: string) => {
    try {
      await deleteList(id);
      if (selectedListId === id) {
        setSelectedListId(null);
        setItems([]);
      }
      fetchLists();
    } catch (e) {
      console.error('Error deleting list:', e);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await deleteItem(id);
      if (selectedListId) fetchItems(selectedListId);
    } catch (e) {
      console.error('Error deleting item:', e);
    }
  };

  const handleToggleItem = async (item: ShoppingItem) => {
    try {
      await toggleItemChecked(item.id);
      if (selectedListId) fetchItems(selectedListId);
    } catch (e) {
      console.error('Error toggling item:', e);
    }
  };

  const openListModal = () => setIsListModalOpen(true);

  const openEditListModal = (list: ShoppingList) => {
    setEditingList(list);
    setListName(list.name);
    setIsListModalOpen(true);
  };

  const closeListModal = () => {
    setIsListModalOpen(false);
    setEditingList(null);
    setListName('');
  };

  const openItemModal = () => setIsItemModalOpen(true);

  const openEditItemModal = (item: ShoppingItem) => {
    setEditingItem(item);
    setItemForm({ item_name: item.item_name, quantity: item.quantity || '' });
    setIsItemModalOpen(true);
  };

  const closeItemModal = () => {
    setIsItemModalOpen(false);
    setEditingItem(null);
    setItemForm({ item_name: '', quantity: '' });
  };

  const selectedList = lists.find(l => l.id === selectedListId);
  const completedItems = items.filter(i => i.checked).length;
  const totalItems = items.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 py-6 sm:py-8 px-4 pt-20">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-terracotta mb-6 sm:mb-8 text-center flex items-center justify-center gap-2 sm:gap-3">
          <ShoppingCart size={32} className="sm:w-10 sm:h-10" />
          Shopping Lists
        </h1>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
          <div className="md:col-span-1 bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">My Lists</h2>
              <button
                onClick={openListModal}
                className="p-2 bg-terracotta text-white rounded-lg hover:bg-terracotta/90 transition-colors touch-manipulation"
              >
                <Plus size={18} className="sm:w-5 sm:h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {lists.map(list => (
                <div
                  key={list.id}
                  className={`p-3 sm:p-4 rounded-lg border-2 transition-all cursor-pointer group touch-manipulation ${
                    selectedListId === list.id
                      ? 'border-terracotta bg-terracotta/5'
                      : 'border-gray-200 hover:border-terracotta/50'
                  }`}
                  onClick={() => setSelectedListId(list.id)}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-800 text-sm sm:text-base">{list.name}</span>
                    <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditListModal(list);
                        }}
                        className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600 touch-manipulation"
                      >
                        <Edit2 size={12} className="sm:w-3.5 sm:h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteList(list.id);
                        }}
                        className="p-1 bg-red-500 text-white rounded hover:bg-red-600 touch-manipulation"
                      >
                        <Trash2 size={12} className="sm:w-3.5 sm:h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {lists.length === 0 && (
                <p className="text-gray-500 text-center py-8 text-sm sm:text-base">No lists yet. Create one!</p>
              )}
            </div>
          </div>

          <div className="md:col-span-2 bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
            {selectedList ? (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 sm:mb-6 gap-3 sm:gap-0">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{selectedList.name}</h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                      {completedItems} of {totalItems} items completed
                    </p>
                  </div>
                  <button
                    onClick={openItemModal}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-terracotta text-white rounded-lg hover:bg-terracotta/90 transition-colors touch-manipulation text-sm sm:text-base"
                  >
                    <Plus size={18} className="sm:w-5 sm:h-5" />
                    Add Item
                  </button>
                </div>

                {totalItems > 0 && (
                  <div className="mb-5 sm:mb-6">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(completedItems / totalItems) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {items.map(item => (
                    <div
                      key={item.id}
                      className={`p-3 sm:p-4 rounded-lg border-2 transition-all group ${
                        item.checked
                          ? 'border-green-200 bg-green-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3 sm:gap-4">
                        <button
                          onClick={() => handleToggleItem(item)}
                          className={`flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded border-2 flex items-center justify-center transition-all touch-manipulation ${
                            item.checked
                              ? 'bg-green-500 border-green-500'
                              : 'border-gray-300 hover:border-green-500'
                          }`}
                        >
                          {item.checked && <Check size={16} className="text-white" />}
                        </button>

                        <div className="flex-1">
                          <span className={`font-medium text-sm sm:text-base ${item.checked ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                            {item.item_name}
                          </span>
                          {item.quantity && (
                            <span className={`ml-2 text-xs sm:text-sm ${item.checked ? 'text-gray-400' : 'text-gray-600'}`}>
                              ({item.quantity})
                            </span>
                          )}
                        </div>

                        <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditItemModal(item)}
                            className="p-1 bg-blue-500 text-white rounded hover:bg-blue-600 touch-manipulation"
                          >
                            <Edit2 size={12} className="sm:w-3.5 sm:h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1 bg-red-500 text-white rounded hover:bg-red-600 touch-manipulation"
                          >
                            <Trash2 size={12} className="sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {items.length === 0 && (
                    <p className="text-gray-500 text-center py-8 text-sm sm:text-base">No items yet. Add your first item!</p>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart size={48} className="sm:w-16 sm:h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-base sm:text-lg">Select a list or create a new one to get started</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {isListModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-terracotta">
                {editingList ? 'Edit List' : 'New List'}
              </h2>
              <button onClick={closeListModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleListSubmit}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">List Name</label>
                <input
                  type="text"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta focus:border-transparent"
                  placeholder="e.g., Weekly Groceries"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeListModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-terracotta text-white rounded-lg hover:bg-terracotta/90 transition-colors"
                >
                  {editingList ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-terracotta">
                {editingItem ? 'Edit Item' : 'Add Item'}
              </h2>
              <button onClick={closeItemModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleItemSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Item Name</label>
                <input
                  type="text"
                  value={itemForm.item_name}
                  onChange={(e) => setItemForm({ ...itemForm, item_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta focus:border-transparent"
                  placeholder="e.g., Milk"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <input
                  type="text"
                  value={itemForm.quantity}
                  onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-terracotta focus:border-transparent"
                  placeholder="e.g., 2 liters"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeItemModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-terracotta text-white rounded-lg hover:bg-terracotta/90 transition-colors"
                >
                  {editingItem ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
