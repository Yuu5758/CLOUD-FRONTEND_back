<template>
  <div class="docs-container fade-in">
    <el-row :gutter="24">
      <!-- Left Column: API Sidebar List & Parameter Editor -->
      <el-col :span="11">
        <el-card shadow="never" class="api-selector-card">
          <div class="card-header">
            <h3>API Endpoints</h3>
            <span class="sub-title">Select an endpoint to view documentation & execute playground requests</span>
          </div>

          <div class="endpoint-categories">
            <!-- Folders API Category -->
            <div class="category-section">
              <div class="category-title">
                <el-icon class="category-icon-inline"><FolderOpened /></el-icon>
                <span>Folders (Buckets)</span>
              </div>
              <div class="endpoint-list">
                <button 
                  v-for="ep in folderEndpoints" 
                  :key="ep.id" 
                  class="endpoint-btn"
                  :class="{ active: activeEndpoint.id === ep.id }"
                  @click="selectEndpoint(ep)"
                >
                  <span class="method-badge" :class="ep.method.toLowerCase()">{{ ep.method }}</span>
                  <span class="ep-name">{{ ep.name }}</span>
                </button>
              </div>
            </div>

            <!-- Files API Category -->
            <div class="category-section">
              <div class="category-title">
                <el-icon class="category-icon-inline"><Document /></el-icon>
                <span>Files (Objects)</span>
              </div>
              <div class="endpoint-list">
                <button 
                  v-for="ep in fileEndpoints" 
                  :key="ep.id" 
                  class="endpoint-btn"
                  :class="{ active: activeEndpoint.id === ep.id }"
                  @click="selectEndpoint(ep)"
                >
                  <span class="method-badge" :class="ep.method.toLowerCase()">{{ ep.method }}</span>
                  <span class="ep-name">{{ ep.name }}</span>
                </button>
              </div>
            </div>

            <!-- Team Collaboration API Category -->
            <div class="category-section">
              <div class="category-title">
                <el-icon class="category-icon-inline"><Share /></el-icon>
                <span>Team & Collaborators</span>
              </div>
              <div class="endpoint-list">
                <button 
                  v-for="ep in collabEndpoints" 
                  :key="ep.id" 
                  class="endpoint-btn"
                  :class="{ active: activeEndpoint.id === ep.id }"
                  @click="selectEndpoint(ep)"
                >
                  <span class="method-badge" :class="ep.method.toLowerCase()">{{ ep.method }}</span>
                  <span class="ep-name">{{ ep.name }}</span>
                </button>
              </div>
            </div>

            <!-- Account & Keys API Category -->
            <div class="category-section">
              <div class="category-title">
                <el-icon class="category-icon-inline"><DataLine /></el-icon>
                <span>Account & Keys</span>
              </div>
              <div class="endpoint-list">
                <button 
                  v-for="ep in accountEndpoints" 
                  :key="ep.id" 
                  class="endpoint-btn"
                  :class="{ active: activeEndpoint.id === ep.id }"
                  @click="selectEndpoint(ep)"
                >
                  <span class="method-badge" :class="ep.method.toLowerCase()">{{ ep.method }}</span>
                  <span class="ep-name">{{ ep.name }}</span>
                </button>
              </div>
            </div>
          </div>
        </el-card>

        <!-- Parameter and Authentication Panel -->
        <el-card shadow="never" class="params-card">
          <div class="card-header">
            <h3>Configure Request</h3>
            <span class="sub-title">Customize request headers, path parameters, and query options</span>
          </div>

          <el-form label-position="top" class="params-form">
            <!-- Headers Section (Read-only for Security/Ease) -->
            <div class="form-group-title">
              <el-icon class="category-icon-inline"><Lock /></el-icon>
              <span>Headers (Authenticated Session)</span>
            </div>
            <el-row :gutter="12">
              <el-col :span="12">
                <el-form-item label="x-bina-id">
                  <el-input :value="binaId" disabled placeholder="BINA ID" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="x-secret-access">
                  <el-input :value="secretAccess ? '••••••••••••••••' : ''" disabled placeholder="Secret Access" />
                </el-form-item>
              </el-col>
            </el-row>

            <!-- Path Parameters Section (Only shows relevant inputs) -->
            <div v-if="activeEndpoint.pathParams && activeEndpoint.pathParams.length > 0">
              <div class="form-group-title">
                <el-icon class="category-icon-inline"><Location /></el-icon>
                <span>Path Parameters</span>
              </div>
              <el-row :gutter="12">
                <el-col :span="12" v-for="param in activeEndpoint.pathParams" :key="param.key">
                  <el-form-item :label="param.label">
                    <el-input v-model="requestParams[param.key]" :placeholder="param.placeholder" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- Query Parameters Section (Only shows relevant inputs) -->
            <div v-if="activeEndpoint.queryParams && activeEndpoint.queryParams.length > 0">
              <div class="form-group-title">
                <el-icon class="category-icon-inline"><Search /></el-icon>
                <span>Query Parameters</span>
              </div>
              <el-row :gutter="12">
                <el-col :span="12" v-for="param in activeEndpoint.queryParams" :key="param.key">
                  <el-form-item :label="param.label">
                    <el-input v-model="requestQuery[param.key]" :placeholder="param.placeholder" />
                  </el-form-item>
                </el-col>
              </el-row>
            </div>

            <!-- JSON Payload / Body Editor -->
            <div v-if="activeEndpoint.hasBody">
              <div class="form-group-title">
                <el-icon class="category-icon-inline"><Edit /></el-icon>
                <span>Request Body (JSON)</span>
              </div>
              <el-form-item>
                <el-input 
                  type="textarea" 
                  :rows="5" 
                  v-model="requestBody"
                  placeholder="Enter JSON Payload"
                  class="code-textarea"
                />
              </el-form-item>
            </div>

            <!-- Multipart Form Upload Input and Fields -->
            <div v-if="activeEndpoint.isMultipart">
              <div class="form-group-title">
                <el-icon class="category-icon-inline"><Upload /></el-icon>
                <span>Multipart Form Details</span>
              </div>
              <el-form-item label="Select File to Upload">
                <div class="custom-file-upload">
                  <input type="file" id="file-uploader" @change="handleFileChange" class="hidden-uploader" />
                  <label for="file-uploader" class="upload-label">
                    <el-icon><Upload /></el-icon>
                    <span>{{ selectedFile ? selectedFile.name : 'Choose File...' }}</span>
                  </label>
                  <div class="file-size-hint" v-if="selectedFile">
                    File size: {{ formatBytes(selectedFile.size) }}
                  </div>
                </div>
              </el-form-item>
              <el-row :gutter="12">
                <el-col :span="12">
                  <el-form-item label="id_bucket (Bucket ID)">
                    <el-input v-model="multipartFields.id_bucket" placeholder="e.g. 2" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="bucket (Bucket Name)">
                    <el-input v-model="multipartFields.bucket" placeholder="e.g. BINA" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="patch (File Path)">
                <el-input v-model="multipartFields.patch" placeholder="e.g. apk/Default.rdp" />
              </el-form-item>
            </div>

            <!-- Execute Trigger Button -->
            <el-button 
              type="primary" 
              class="execute-btn" 
              :loading="executing" 
              @click="executePlayground"
            >
              <el-icon style="margin-right: 6px;"><Promotion /></el-icon>
              Execute Request
            </el-button>
          </el-form>
        </el-card>
      </el-col>

      <!-- Right Column: Interactive Live Playground & Console Output -->
      <el-col :span="13">
        <!-- Live Request Console Card -->
        <el-card shadow="never" class="console-card">
          <div class="card-header console-header">
            <div>
              <h3>Console Playground</h3>
              <span class="sub-title">Live payload details sent to the backend proxy</span>
            </div>
            <div class="method-url-container" v-if="activeEndpoint">
              <span class="method-badge big-badge" :class="activeEndpoint.method.toLowerCase()">{{ activeEndpoint.method }}</span>
              <span class="url-display">{{ getFullParsedUrl() }}</span>
            </div>
          </div>

          <!-- Sandbox Live Outputs -->
          <div class="console-panels">
            <!-- No Request Executed Empty State -->
            <div v-if="!responseLoaded && !executing" class="empty-playground">
              <img src="/logo.png" alt="Empty Console" class="empty-icon" />
              <h4>Playground Ready for Execution</h4>
              <p>Configure parameters on the left and click **Execute Request** to run live calls against the backend.</p>
            </div>

            <!-- Loading Spinner State -->
            <div v-else-if="executing" class="loading-playground">
              <el-skeleton animated :rows="6" />
            </div>

            <!-- Real-Time Request Executed Output Panel -->
            <div v-else class="playground-result-container">
              <!-- Network Stats row -->
              <div class="playground-stats">
                <div class="stat-pill" :class="responseStatus >= 200 && responseStatus < 300 ? 'status-success' : 'status-error'">
                  Status: {{ responseStatus }} {{ responseStatusText }}
                </div>
                <div class="stat-pill status-time">
                  Latency: {{ responseLatency }} ms
                </div>
                <button class="copy-btn" @click="copyResponse">
                  <el-icon v-if="copied"><Check /></el-icon>
                  <el-icon v-else><CopyDocument /></el-icon>
                  <span>{{ copied ? 'Copied!' : 'Copy Response' }}</span>
                </button>
              </div>

              <!-- Live Output Tab selector -->
              <el-tabs v-model="activeConsoleTab" class="playground-tabs">
                <el-tab-pane label="Real Response" name="real">
                  <div class="code-container">
                    <pre><code class="json-code">{{ formattedResponse }}</code></pre>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="Documentation Example" name="example">
                  <div class="code-container doc-example">
                    <pre><code class="json-code">{{ activeEndpoint.exampleResponse }}</code></pre>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useState } from '#app'
import { Check, CopyDocument, Upload, FolderOpened, Document, Share, Lock, Location, Search, Edit, Promotion, DataLine, Timer } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

definePageMeta({ layout: 'app' })

const binaId = useState('binaId')
const secretAccess = useState('secretAccess')

const folderEndpoints = [
  {
    id: 'list-private',
    method: 'GET',
    name: 'List Private Folders',
    url: '/api/cloud/buckets',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "buckets": [
        {
          "id": 12,
          "bucket": "DOKUMEN_PRIBADI",
          "role": "owner",
          "is_shared": false,
          "is_public": false,
          "owner_name": "INDRATA ARGA SUKMANA"
        }
      ]
    }, null, 2)
  },
  {
    id: 'list-sharing',
    method: 'GET',
    name: 'List Sharing Folders',
    url: '/api/cloud/sharing',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "buckets": [
        {
          "id": 2,
          "bucket": "1/BINA",
          "role": "write",
          "is_shared": true,
          "is_public": true,
          "owner_name": "M WAHYU ILHAM AL AZIS"
        }
      ]
    }, null, 2)
  },
  {
    id: 'create-bucket',
    method: 'POST',
    name: 'Create Folder',
    url: '/api/cloud/buckets',
    pathParams: [],
    queryParams: [],
    hasBody: true,
    defaultBody: JSON.stringify({
      "bucket_name": "PROYEK_BARU",
      "is_shared": true
    }, null, 2),
    exampleResponse: JSON.stringify({
      "message": "Bucket 'PROYEK_BARU' created successfully"
    }, null, 2)
  },
  {
    id: 'delete-bucket',
    method: 'DELETE',
    name: 'Delete Folder',
    url: '/api/cloud/buckets/:bucket_name',
    pathParams: [
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. PROYEK_BARU', defaultValue: '' }
    ],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "message": "Bucket 'PROYEK_BARU' deleted successfully"
    }, null, 2)
  },
  {
    id: 'set-public',
    method: 'PUT',
    name: 'Set Folder Public',
    url: '/api/cloud/buckets/:bucket_name/public',
    pathParams: [
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: '' }
    ],
    queryParams: [],
    hasBody: true,
    defaultBody: JSON.stringify({
      "is_public": true
    }, null, 2),
    exampleResponse: JSON.stringify({
      "message": "Bucket visibility updated"
    }, null, 2)
  },
  {
    id: 'toggle-versioning',
    method: 'PUT',
    name: 'Toggle Versioning',
    url: '/api/cloud/buckets/:bucket_name/versioning',
    pathParams: [
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: '' }
    ],
    queryParams: [],
    hasBody: true,
    defaultBody: JSON.stringify({
      "enabled": true
    }, null, 2),
    exampleResponse: JSON.stringify({
      "message": "Versioning toggled successfully"
    }, null, 2)
  }
]

const fileEndpoints = [
  {
    id: 'list-files',
    method: 'GET',
    name: 'List Files',
    url: '/api/cloud/list/:owner_or_shared_id/:bucket_name',
    pathParams: [
      { key: 'owner_or_shared_id', label: 'Bina ID or Bucket ID', placeholder: 'e.g. 2 or BINAZZ1SZ', defaultValue: '2' },
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA or MY_BUCKET', defaultValue: 'BINA' }
    ],
    queryParams: [
      { key: 'page', label: 'Page Number', placeholder: 'e.g. 1', defaultValue: '1' },
      { key: 'limit', label: 'Items Limit', placeholder: 'e.g. 10', defaultValue: '10' }
    ],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "versioning_enabled": true,
      "total_files": 2,
      "total_pages": 1,
      "current_page": 1,
      "files": [
        {
          "name": "foto_profil.jpg",
          "version_id": "g3jK9sA1pL8q7wE6dF5rT4yU3iO2p",
          "size": "1.4 MB",
          "size_bytes": 1468006,
          "is_latest": true,
          "modified": "2026-05-19 11:05:42",
          "is_dir": false
        }
      ]
    }, null, 2)
  },
  {
    id: 'stream-upload',
    method: 'POST',
    name: 'Upload File',
    url: '/api/cloud/upload',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    isMultipart: true,
    exampleResponse: JSON.stringify({
      "message": "Uploaded successfully to local storage",
      "bucket": "BINA",
      "filename": "apk/Default.rdp",
      "url": "/api/cloud/objects/2/shared/BINA/apk/Default.rdp",
      "version_id": "v1_abcxyz"
    }, null, 2)
  },
  {
    id: 'get-file',
    method: 'GET',
    name: 'Get / Download File',
    url: '/api/cloud/objects/:owner_or_id/:bucket_name/:file_name',
    pathParams: [
      { key: 'owner_or_id', label: 'Owner / Bina ID', placeholder: 'e.g. BINAZZ1SZ or 2', defaultValue: '' },
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: '' },
      { key: 'file_name', label: 'File Name', placeholder: 'e.g. foto.jpg', defaultValue: '' }
    ],
    queryParams: [
      { key: 'version_id', label: 'Version ID (optional)', placeholder: 'e.g. g3jK9sA1pL8q', defaultValue: '' },
      { key: 'is_shared', label: 'Is Shared', placeholder: 'true or false', defaultValue: '' }
    ],
    hasBody: false,
    exampleResponse: '(Binary file content — image, video, document, etc.)'
  },
  {
    id: 'delete-file',
    method: 'POST',
    name: 'Delete File',
    url: '/api/cloud/delete',
    pathParams: [],
    queryParams: [],
    hasBody: true,
    defaultBody: JSON.stringify({
      "id_bucket": "2",
      "id_file": "test.jpg"
    }, null, 2),
    exampleResponse: JSON.stringify({
      "status": "Success",
      "message": "File 'test.jpg' successfully deleted"
    }, null, 2)
  }
]

const collabEndpoints = [
  {
    id: 'list-collabs',
    method: 'GET',
    name: 'List Collaborators',
    url: '/api/cloud/buckets/:owner_id/:bucket_name/collabs',
    pathParams: [
      { key: 'owner_id', label: 'Owner ID', placeholder: 'e.g. 1', defaultValue: '1' },
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: 'BINA' }
    ],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify([
      {
        "collaborator_id": 1,
        "nama_lengkap": "M WAHYU ILHAM AL AZIS",
        "nik": "202408053482",
        "permission": "owner"
      },
      {
        "collaborator_id": 55,
        "nama_lengkap": "INDRATA ARGA SUKMANA ",
        "nik": "202504255756",
        "permission": "write"
      }
    ], null, 2)
  },
  {
    id: 'add-collab',
    method: 'POST',
    name: 'Add Collaborator',
    url: '/api/cloud/buckets/:bucket_name/collab',
    pathParams: [
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: 'BINA' }
    ],
    queryParams: [],
    hasBody: true,
    defaultBody: JSON.stringify({
      "collaborator_id": 55,
      "permission": "write"
    }, null, 2),
    exampleResponse: JSON.stringify({
      "message": "Collaborator added successfully"
    }, null, 2)
  },
  {
    id: 'remove-collab',
    method: 'DELETE',
    name: 'Remove Collaborator',
    url: '/api/cloud/buckets/:bucket_name/collabs/:collaborator_id',
    pathParams: [
      { key: 'bucket_name', label: 'Bucket Name', placeholder: 'e.g. BINA', defaultValue: 'BINA' },
      { key: 'collaborator_id', label: 'Collaborator ID', placeholder: 'e.g. 55', defaultValue: '55' }
    ],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "message": "Collaborator removed successfully"
    }, null, 2)
  }
]

const accountEndpoints = [
  {
    id: 'get-stats',
    method: 'GET',
    name: 'Storage Stats',
    url: '/api/cloud/stats',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "used_quota_bytes": 52428800,
      "total_quota_bytes": 100000000000,
      "shared_quota_bytes": 0,
      "total_files": 42
    }, null, 2)
  },
  {
    id: 'get-activities',
    method: 'GET',
    name: 'Activity Log',
    url: '/api/cloud/activities',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify([
      {
        "action": "upload_file",
        "bucket_name": "BINA",
        "detail": "Uploaded 'foto.jpg' (1.4 MB) via form-data",
        "created_at": "2026-05-19T12:00:00"
      }
    ], null, 2)
  },
  {
    id: 'regen-keys',
    method: 'GET',
    name: 'Regenerate Keys',
    url: '/api/cloud/keys/regenerate',
    pathParams: [],
    queryParams: [],
    hasBody: false,
    exampleResponse: JSON.stringify({
      "bina_id": "NEWBINAID123",
      "secret_access": "new_secret_key_here",
      "message": "Keys regenerated successfully"
    }, null, 2)
  }
]

const activeEndpoint = ref(folderEndpoints[0])
const requestParams = ref({})
const requestQuery = ref({})
const requestBody = ref('')
const selectedFile = ref(null)

const multipartFields = ref({
  id_bucket: '2',
  bucket: 'BINA',
  patch: 'apk/Default.rdp'
})

const executing = ref(false)
const responseLoaded = ref(false)
const responseStatus = ref(0)
const responseStatusText = ref('')
const responseLatency = ref(0)
const formattedResponse = ref('')
const copied = ref(false)
const activeConsoleTab = ref('real')

const selectEndpoint = (ep) => {
  activeEndpoint.value = ep
  requestParams.value = {}
  requestQuery.value = {}
  
  if (ep.pathParams) {
    ep.pathParams.forEach(p => {
      requestParams.value[p.key] = p.defaultValue
    })
  }

  if (ep.queryParams) {
    ep.queryParams.forEach(q => {
      requestQuery.value[q.key] = q.defaultValue
    })
  }

  requestBody.value = ep.defaultBody || ''
  selectedFile.value = null
  responseLoaded.value = false
}

// Auto-fill filename path-parameter dynamically when a local file is picked
const handleFileChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    selectedFile.value = file
    if (activeEndpoint.value.isMultipart) {
      let currentPatch = multipartFields.value.patch || ''
      if (currentPatch && !currentPatch.endsWith('/')) {
        const parts = currentPatch.split('/')
        if (parts.length > 0 && parts[parts.length - 1].includes('.')) {
          parts[parts.length - 1] = file.name
          multipartFields.value.patch = parts.join('/')
        } else {
          multipartFields.value.patch = currentPatch + '/' + file.name
        }
      } else {
        multipartFields.value.patch = currentPatch + file.name
      }
    } else if (activeEndpoint.value.id === 'stream-upload') {
      requestParams.value['file_name'] = file.name
    }
  }
}

const getFullParsedUrl = () => {
  if (!activeEndpoint.value) return ''
  
  let parsedUrl = activeEndpoint.value.url
  
  // Replace path parameters
  if (activeEndpoint.value.pathParams) {
    activeEndpoint.value.pathParams.forEach(p => {
      const val = requestParams.value[p.key] || `:${p.key}`
      parsedUrl = parsedUrl.replace(`:${p.key}`, encodeURIComponent(val))
    })
  }
  
  // Append query parameters
  if (activeEndpoint.value.queryParams) {
    const qParts = []
    activeEndpoint.value.queryParams.forEach(q => {
      const val = requestQuery.value[q.key]
      if (val !== undefined && val !== '') {
        qParts.push(`${q.key}=${encodeURIComponent(val)}`)
      }
    })
    if (qParts.length > 0) {
      parsedUrl += '?' + qParts.join('&')
    }
  }
  
  return parsedUrl
}

const executePlayground = async () => {
  executing.value = true
  responseLoaded.value = false
  copied.value = false
  activeConsoleTab.value = 'real'
  
  const targetUrl = getFullParsedUrl()
  const headers = {
    'x-bina-id': binaId.value || '',
    'x-secret-access': secretAccess.value || ''
  }

  let body = null
  
  // Configure Payload/Stream/Multipart body
  if (activeEndpoint.value.isMultipart) {
    if (!selectedFile.value) {
      ElMessage.warning('Please select a local file to upload')
      executing.value = false
      return
    }
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    formData.append('id_bucket', multipartFields.value.id_bucket)
    formData.append('bucket', multipartFields.value.bucket)
    formData.append('patch', multipartFields.value.patch)
    body = formData
    // Do not set Content-Type header for multipart/form-data so the browser sets the boundary automatically
  } else if (activeEndpoint.value.id === 'stream-upload') {
    if (!selectedFile.value) {
      ElMessage.warning('Please select a local file to stream upload')
      executing.value = false
      return
    }
    headers['Content-Type'] = 'application/octet-stream'
    body = selectedFile.value
  } else if (activeEndpoint.value.hasBody) {
    try {
      body = JSON.parse(requestBody.value)
      headers['Content-Type'] = 'application/json'
    } catch (e) {
      ElMessage.error('Invalid Request Body: Payload must be valid JSON')
      executing.value = false
      return
    }
  }

  const startTime = Date.now()
  
  try {
    const response = await fetch(targetUrl, {
      method: activeEndpoint.value.method,
      headers: headers,
      body: activeEndpoint.value.isMultipart ? body : (body ? (typeof body === 'string' || body instanceof Blob ? body : JSON.stringify(body)) : undefined)
    })
    
    const latency = Date.now() - startTime
    responseLatency.value = latency
    responseStatus.value = response.status
    responseStatusText.value = response.statusText || (response.status === 200 ? 'OK' : response.status === 403 ? 'Forbidden' : 'Error')
    
    const textRes = await response.text()
    try {
      const jsonRes = JSON.parse(textRes)
      formattedResponse.value = JSON.stringify(jsonRes, null, 2)
    } catch (e) {
      formattedResponse.value = textRes || 'Empty Response'
    }
    
    ElMessage.success('Request executed successfully')
  } catch (err) {
    const latency = Date.now() - startTime
    responseLatency.value = latency
    responseStatus.value = 500
    responseStatusText.value = 'Network Error'
    formattedResponse.value = JSON.stringify({
      error: 'Network Execution Error',
      message: err.message
    }, null, 2)
    ElMessage.error('Network connection error')
  } finally {
    executing.value = false
    responseLoaded.value = true
  }
}

const copyResponse = () => {
  navigator.clipboard.writeText(formattedResponse.value)
  copied.value = true
  ElMessage.success('Response JSON copied to clipboard')
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

onMounted(() => {
  selectEndpoint(folderEndpoints[0])
})
</script>

<style scoped>
.docs-container {
  padding: 8px 0 40px 0;
  max-width: 1600px;
  margin: 0 auto;
}

.api-selector-card, .params-card, .console-card {
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  margin-bottom: 24px;
}

.card-header {
  border-bottom: 1px solid #f3f4f6;
  padding: 16px 20px;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #111827;
}

.sub-title {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
  display: block;
}

.endpoint-categories {
  padding: 20px;
  max-height: 480px;
  overflow-y: auto;
}

.category-section {
  margin-bottom: 20px;
}

.category-section:last-child {
  margin-bottom: 0;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #3b82f6;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 10px;
}

.category-icon-inline {
  font-size: 15px;
}

.endpoint-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.endpoint-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #f3f4f6;
  background: #f9fafb;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.endpoint-btn:hover {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.endpoint-btn.active {
  background: #eff6ff;
  border-color: #3b82f6;
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.08);
}

.method-badge {
  font-size: 10px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 6px;
  text-transform: uppercase;
  min-width: 54px;
  text-align: center;
}

.method-badge.get {
  background: #ecfdf5;
  color: #10b981;
}

.method-badge.post {
  background: #f5f3ff;
  color: #8b5cf6;
}

.method-badge.delete {
  background: #fef2f2;
  color: #ef4444;
}

.method-badge.put {
  background: #fffbeb;
  color: #d97706;
}

.ep-name {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}

.endpoint-btn.active .ep-name {
  color: #1d4ed8;
}

.params-card {
  margin-bottom: 0;
}

.params-form {
  padding: 20px;
}

.form-group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #4b5563;
  margin: 12px 0 16px 0;
  border-bottom: 1px dashed #e5e7eb;
  padding-bottom: 6px;
}

.code-textarea :deep(.el-textarea__inner) {
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  background: #f8fafc;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.custom-file-upload {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  background: #f8fafc;
  transition: border-color 0.2s ease;
}

.custom-file-upload:hover {
  border-color: #3b82f6;
}

.hidden-uploader {
  display: none;
}

.upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #475569;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.upload-label .el-icon {
  font-size: 28px;
  color: #3b82f6;
}

.file-size-hint {
  font-size: 11px;
  color: #64748b;
  margin-top: 8px;
}

.execute-btn {
  width: 100%;
  height: 42px;
  font-weight: 600;
  border-radius: 8px;
  margin-top: 20px;
  box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2);
}

/* Right Column Console Styling */
.console-card {
  min-height: 800px;
  display: flex;
  flex-direction: column;
}

.console-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.console-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.method-url-container {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  padding: 6px 12px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  max-width: 100%;
  overflow-x: auto;
}

.big-badge {
  font-size: 11px;
  padding: 4px 10px;
}

.url-display {
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
}

.console-panels {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.empty-playground {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 40px;
  background: #fafafb;
}

.empty-icon {
  width: 72px;
  height: 72px;
  margin-bottom: 20px;
  opacity: 0.7;
}

.empty-playground h4 {
  font-size: 15px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 8px 0;
}

.empty-playground p {
  font-size: 13px;
  color: #6b7280;
  max-width: 320px;
  line-height: 1.5;
  margin: 0;
}

.loading-playground {
  padding: 24px;
}

.playground-result-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background: #ffffff;
}

.playground-stats {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.stat-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 9999px;
}

.status-success {
  background: #d1fae5;
  color: #065f46;
}

.status-error {
  background: #fee2e2;
  color: #991b1b;
}

.status-time {
  background: #f1f5f9;
  color: #475569;
}

.copy-btn {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  border-radius: 9999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.playground-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.playground-tabs :deep(.el-tabs__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 12px;
}

.playground-tabs :deep(.el-tab-pane) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.code-container {
  flex: 1;
  background: #0f172a;
  border-radius: 12px;
  padding: 16px;
  overflow: auto;
  border: 1px solid #1e293b;
  max-height: 560px;
}

.doc-example {
  background: #1e293b;
}

.json-code {
  font-family: 'Courier New', Courier, monospace;
  font-size: 13px;
  color: #38bdf8;
  line-height: 1.5;
  white-space: pre-wrap;
}

.fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
