<template>
    <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex">
      <AdminSidebar :is-open="isSidebarOpen" />

      <!-- Main Content -->
      <div :class="{'ml-0': !isSidebarOpen, 'ml-64': isSidebarOpen}" class="flex-1 transition-all duration-300">
        <!-- Header -->
        <header class="flex justify-between items-center mb-6">
        <div class="flex items-center space-x-4">
          <button @click="toggleSidebar" class="text-gray-300 hover:text-white transition-all duration-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
            {{ t('admin.users.title') }}
          </h1>
        </div>
        <div class="flex items-center space-x-4">
          <div class="relative">
            <input
              v-model="searchTerm"
              type="text"
              :placeholder="t('admin.users.search')"
              class="pl-10 pr-4 py-2 rounded-lg border border-gray-700 bg-gray-800 text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
            />
            <span class="absolute left-3 top-2.5 text-gray-400">
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                ></path>
              </svg>
            </span>
          </div>
          
        </div>
      </header>

        <!-- Role Filter Tabs -->
        <div class="mb-6">
          <div class="flex space-x-4 border-b border-gray-700">
            <button 
              @click="activeRoleFilter = 'all'" 
              :class="['px-4 py-2 font-medium transition-all duration-200', activeRoleFilter === 'all' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200']"
            >
              {{ t('admin.users.roleTabs.all') }}
            </button>
            <button 
              @click="activeRoleFilter = 'Admin'" 
              :class="['px-4 py-2 font-medium transition-all duration-200', activeRoleFilter === 'Admin' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200']"
            >
              {{ t('admin.users.roleTabs.admin') }}
            </button>
            <button 
              @click="activeRoleFilter = 'Client'" 
              :class="['px-4 py-2 font-medium transition-all duration-200', activeRoleFilter === 'Client' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200']"
            >
              {{ t('admin.users.roleTabs.client') }}
            </button>
            <button 
              @click="activeRoleFilter = 'EntrepriseAdmin'" 
              :class="['px-4 py-2 font-medium transition-all duration-200', activeRoleFilter === 'EntrepriseAdmin' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200']"
            >
              {{ t('admin.users.roleTabs.enterpriseAdmin') }}
            </button>
            <button 
              @click="activeRoleFilter = 'Owner'" 
              :class="['px-4 py-2 font-medium transition-all duration-200', activeRoleFilter === 'Owner' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-gray-200']"
            >
              {{ t('admin.users.roleTabs.owner') }}
            </button>
          </div>
        </div>
  
        <!-- Users Table -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
          <table class="min-w-full divide-y divide-gray-700">
            <thead class="bg-gray-900">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{{ t('admin.users.table.user') }}</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{{ t('admin.users.table.email') }}</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{{ t('admin.users.table.role') }}</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{{ t('admin.users.table.status') }}</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">{{ t('admin.users.table.actions') }}</th>
              </tr>
            </thead>
            <tbody class="bg-gray-800 divide-y divide-gray-700">
              <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-gray-700">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                      <div class="h-10 w-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                        {{ user.name.charAt(0) }}
                      </div>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-200">{{ user.name }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-200">{{ user.email }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-900 text-indigo-200">
                    {{ user.displayRole }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span :class="[
                    'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                    user.status === 'Active' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
                  ]">
                    {{ t(`admin.users.status.${user.status.toLowerCase()}`) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button @click="openEditModal(user)" class="text-indigo-400 hover:text-indigo-200 mr-3 transition-colors duration-200">{{ t('admin.users.actions.edit') }}</button>
                  <button 
                    @click="confirmDelete(user)" 
                    class="text-red-400 hover:text-red-200 transition-colors duration-200"
                    :disabled="!canUserBeDeleted(user)"
                    :class="{'opacity-50 cursor-not-allowed': !canUserBeDeleted(user)}"
                    :title="!canUserBeDeleted(user) ? 'Cannot delete Admin or Owner users' : 'Delete user'"
                  >{{ t('admin.users.actions.delete') }}</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Edit User Modal -->
    <div v-if="showEditModal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-gray-800 rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 flex justify-between items-center">
          <h3 class="text-lg font-medium text-white">{{ t('admin.users.editModal.title') }}</h3>
          <button @click="showEditModal = false" class="text-white hover:text-gray-200">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form @submit.prevent="saveUserChanges" class="p-6">
          <div v-if="editError" class="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {{ editError }}
          </div>

          <!-- Full Name -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.users.editModal.fullName') }}</label>
            <input 
              v-model="editedUser.name" 
              type="text" 
              class="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-800 text-gray-200"
              required
            />
          </div>
          
          <!-- Email -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.users.editModal.email') }}</label>
            <input 
              v-model="editedUser.email" 
              type="email" 
              class="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-800 text-gray-200"
              required
            />
            <p class="mt-1 text-xs text-gray-500">{{ t('admin.users.editModal.emailDisclaimer') }}</p>
          </div>
          
          <!-- Role (only allow Client → EntrepriseAdmin) -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.users.editModal.role') }}</label>
            <select 
              v-model="editedUser.role" 
              class="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-800 text-gray-200"
              :disabled="editedUser.originalRole !== 'Client'"
            >
              <option value="Client">{{ t('admin.users.roleTabs.client') }}</option>
              <option value="EntrepriseAdmin" :disabled="editedUser.originalRole !== 'Client'">{{ t('admin.users.roleTabs.enterpriseAdmin') }}</option>
            </select>
            <p class="mt-1 text-xs text-gray-500" v-if="editedUser.originalRole !== 'Client'">
              {{ t('admin.users.editModal.roleDisclaimer') }}
            </p>
          </div>
          
          <!-- Tax ID field when changing to EntrepriseAdmin -->
          <div v-if="editedUser.role === 'EntrepriseAdmin' && editedUser.originalRole === 'Client'" class="mb-4">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.users.editModal.taxId') }}</label>
            <input 
              v-model="editedUser.taxId" 
              type="text" 
              class="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 bg-gray-800 text-gray-200"
              required
            />
            <p class="mt-1 text-xs text-gray-500">{{ t('admin.users.editModal.taxIdRequired') }}</p>
          </div>
          
          <!-- Status -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.users.editModal.status') }}</label>
            <div class="flex items-center space-x-4">
              <label class="inline-flex items-center" :class="{ 'opacity-50': isStatusDisabled }">
                <input
                  type="radio"
                  v-model="editedUser.isApproved"
                  :value="true"
                  class="form-radio h-4 w-4 text-indigo-600"
                  :disabled="isStatusDisabled"
                />
                <span class="ml-2 text-gray-400">{{ t('admin.users.status.active') }}</span>
              </label>
              <label class="inline-flex items-center" :class="{ 'opacity-50': isStatusDisabled }">
                <input
                  type="radio"
                  v-model="editedUser.isApproved"
                  :value="false"
                  class="form-radio h-4 w-4 text-indigo-600"
                  :disabled="isStatusDisabled"
                />
                <span class="ml-2 text-gray-400">{{ t('admin.users.status.inactive') }}</span>
              </label>
            </div>
            <p v-if="editedUser.role === 'Client'" class="mt-1 text-xs text-gray-500">
              {{ t('admin.users.editModal.statusDisabledClient') }}
            </p>
            <p v-if="editedUser.role === 'EntrepriseAdmin' && editedUser.isOwner" class="mt-1 text-xs text-gray-500">
              {{ t('admin.users.editModal.statusDisabledOwner') }}
            </p>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              type="button" 
              @click="showEditModal = false"
              class="px-4 py-2 border border-gray-700 rounded-md text-sm font-medium text-gray-400 bg-gray-800 hover:bg-gray-700 transition-all duration-200"
            >
              {{ t('admin.users.editModal.cancel') }}
            </button>
            <button 
              type="submit" 
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
              :disabled="isSaving"
            >
              {{ isSaving ? t('admin.users.editModal.saving') : t('admin.users.editModal.save') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-gray-800 rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        <div class="px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 flex justify-between items-center">
          <h3 class="text-lg font-medium text-white">{{ t('admin.users.deleteModal.title') }}</h3>
          <button @click="showDeleteModal = false" class="text-white hover:text-gray-200">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div class="p-6">
          <div class="mb-4">
            <div class="flex items-center justify-center mb-4">
              <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <svg class="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
            <p class="text-gray-400 text-center mb-2">{{ t('admin.users.deleteModal.question') }}</p>
            <p class="text-gray-500 text-sm text-center mb-4">{{ t('admin.users.deleteModal.warning') }}</p>
            
            <div v-if="userToDelete" class="bg-gray-700 p-4 rounded-lg mb-4">
              <p class="text-gray-400 font-medium">{{ userToDelete.name }}</p>
              <p class="text-gray-500 text-sm">{{ userToDelete.email }}</p>
              <p class="text-gray-500 text-sm">Role: {{ userToDelete.displayRole }}</p>
            </div>

            <div v-if="deleteError" class="p-3 bg-red-100 text-red-700 rounded-lg mb-4">
              {{ deleteError }}
            </div>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              type="button" 
              @click="showDeleteModal = false"
              class="px-4 py-2 border border-gray-700 rounded-md text-sm font-medium text-gray-400 bg-gray-800 hover:bg-gray-700 transition-all duration-200"
            >
              {{ t('admin.users.deleteModal.cancel') }}
            </button>
            <button 
              @click="deleteUser"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
              :disabled="isDeleting"
            >
              {{ isDeleting ? t('admin.users.deleteModal.deleting') : t('admin.users.deleteModal.delete') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, computed } from 'vue'
  import AdminSidebar from '@/components/AdminSidebar.vue'
  import { api } from '@/services/api'
  import { useI18n } from 'vue-i18n'
  
  const { t } = useI18n()
  const isSidebarOpen = ref(false)
  const searchTerm = ref('')
  const activeRoleFilter = ref('all')
  
  const toggleSidebar = () => {
    isSidebarOpen.value = !isSidebarOpen.value
  }
  
  const users = ref([])
  const showEditModal = ref(false)
  const editedUser = ref({})
  const isSaving = ref(false)
  const editError = ref('')

  // Delete related variables
  const showDeleteModal = ref(false)
  const userToDelete = ref(null)
  const isDeleting = ref(false)
  const deleteError = ref('')

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users')
      users.value = response.data.$values.map(user => ({
        id: user.id,
        name: user.fullName,
        email: user.email,
        role: user.role,
        originalRole: user.role, // Store original role for comparison
        isOwner: user.isOwner,
        displayRole: user.isOwner ? 'Owner' : user.role,
        status: user.isApproved ? 'Active' : 'Inactive',
        isApproved: user.isApproved
      }))
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const openEditModal = (user) => {
    editedUser.value = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      originalRole: user.originalRole,
      isApproved: user.isApproved === true,
      isOwner: user.isOwner === true,
      taxId: ''
    }
    showEditModal.value = true
    editError.value = ''
  }

  const saveUserChanges = async () => {
    try {
      isSaving.value = true
      editError.value = ''

      // Email validation check
      if (!isValidEmail(editedUser.value.email)) {
        editError.value = t('admin.users.errors.invalidEmail')
        isSaving.value = false
        return
      }

      // Enforce status restrictions
      let isApprovedStatus = editedUser.value.isApproved
      
      // Clients are always approved
      if (editedUser.value.role === 'Client') {
        isApprovedStatus = true
      }
      
      // Owners are always approved
      if (editedUser.value.role === 'EntrepriseAdmin' && editedUser.value.isOwner) {
        isApprovedStatus = true
      }

      // Prepare data for API
      const userData = {
        id: editedUser.value.id,
        fullName: editedUser.value.name,
        email: editedUser.value.email,
        role: editedUser.value.role,
        isApproved: isApprovedStatus
      }

      // Add taxId when changing to EntrepriseAdmin
      if (editedUser.value.role === 'EntrepriseAdmin' && editedUser.value.originalRole === 'Client') {
        if (!editedUser.value.taxId?.trim()) {
          editError.value = t('admin.users.errors.taxIdRequired')
          isSaving.value = false
          return
        }
        userData.taxId = editedUser.value.taxId
      }

      // Send update to backend
      await api.put(`/admin/users/${editedUser.value.id}`, userData)
      
      // Update local data
      const index = users.value.findIndex(u => u.id === editedUser.value.id)
      if (index !== -1) {
        users.value[index].name = editedUser.value.name
        users.value[index].email = editedUser.value.email
        users.value[index].role = editedUser.value.role
        users.value[index].originalRole = editedUser.value.role
        users.value[index].isApproved = isApprovedStatus
        users.value[index].status = isApprovedStatus ? 'Active' : 'Inactive'
        users.value[index].displayRole = users.value[index].isOwner ? 'Owner' : users.value[index].role
      }

      showEditModal.value = false
    } catch (error) {
      console.error('Error updating user:', error)
      editError.value = error.response?.data || t('admin.users.errors.edit')
    } finally {
      isSaving.value = false
    }
  }

  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }

  const confirmDelete = (user) => {
    if (!canUserBeDeleted(user)) return
    
    userToDelete.value = user
    showDeleteModal.value = true
    deleteError.value = ''
  }

  const deleteUser = async () => {
    if (!userToDelete.value) return
    
    try {
      isDeleting.value = true
      deleteError.value = ''
      
      // Call API to delete the user
      await api.delete(`/admin/users/${userToDelete.value.id}`)
      
      // Remove user from local state
      users.value = users.value.filter(u => u.id !== userToDelete.value.id)
      
      // Close modal
      showDeleteModal.value = false
      userToDelete.value = null
      
    } catch (error) {
      console.error('Error deleting user:', error)
      deleteError.value = error.response?.data || t('admin.users.errors.delete')
    } finally {
      isDeleting.value = false
    }
  }

  const canUserBeDeleted = (user) => {
    // Only Client and EntrepriseAdmin (non-owner) can be deleted
    return (user.role === 'Client' || (user.role === 'EntrepriseAdmin' && !user.isOwner))
  }

  const filteredUsers = computed(() => {
    let result = users.value

    // Filter by search term
    if (searchTerm.value) {
      const term = searchTerm.value.toLowerCase()
      result = result.filter(user => 
        user.name.toLowerCase().includes(term) || 
        user.email.toLowerCase().includes(term)
      )
    }

    // Filter by role
    if (activeRoleFilter.value !== 'all') {
      if (activeRoleFilter.value === 'Owner') {
        result = result.filter(user => user.role === 'EntrepriseAdmin' && user.isOwner)
      } else if (activeRoleFilter.value === 'EntrepriseAdmin') {
        result = result.filter(user => user.role === 'EntrepriseAdmin' && !user.isOwner)
      } else {
        result = result.filter(user => user.role === activeRoleFilter.value)
      }
    }

    return result
  })

  // Determine if status should be disabled based on role
  const isStatusDisabled = computed(() => {
    return editedUser.value.role === 'Client' || 
           (editedUser.value.role === 'EntrepriseAdmin' && editedUser.value.isOwner)
  })

  onMounted(() => {
    fetchUsers()
  })
  </script>