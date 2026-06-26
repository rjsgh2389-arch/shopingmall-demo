import { useEffect, useRef, useState } from 'react'

const WIDGET_SCRIPT_URL = 'https://upload-widget.cloudinary.com/global/all.js'
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

function loadCloudinaryScript() {
  if (window.cloudinary) {
    return Promise.resolve()
  }

  const existingScript = document.querySelector(`script[src="${WIDGET_SCRIPT_URL}"]`)

  if (existingScript) {
    return new Promise((resolve) => {
      existingScript.addEventListener('load', () => resolve(), { once: true })
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = WIDGET_SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Cloudinary 위젯을 불러오지 못했습니다.'))
    document.body.appendChild(script)
  })
}

async function uploadToCloudinary(file, cloudName, uploadPreset) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    },
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message || '이미지 업로드에 실패했습니다.')
  }

  return data.secure_url
}

function CloudinaryUpload({ value, onChange, label = '상품 이미지' }) {
  const widgetRef = useRef(null)
  const fileInputRef = useRef(null)
  const [ready, setReady] = useState(Boolean(window.cloudinary))
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

  useEffect(() => {
    let mounted = true

    loadCloudinaryScript()
      .then(() => {
        if (mounted) setReady(true)
      })
      .catch((err) => {
        if (mounted) setError(err.message)
      })

    return () => {
      mounted = false
      widgetRef.current?.destroy()
      widgetRef.current = null
    }
  }, [])

  const validateConfig = () => {
    if (!cloudName || !uploadPreset) {
      setError('client/.env에 VITE_CLOUDINARY_CLOUD_NAME, VITE_CLOUDINARY_UPLOAD_PRESET를 설정해 주세요.')
      return false
    }

    return true
  }

  const handleFileUpload = async (file) => {
    setError('')

    if (!validateConfig()) return

    if (!file || !ALLOWED_TYPES.includes(file.type)) {
      setError('JPG, PNG, WEBP, GIF 이미지만 업로드할 수 있습니다.')
      return
    }

    setUploading(true)

    try {
      const secureUrl = await uploadToCloudinary(file, cloudName, uploadPreset)
      onChange(secureUrl)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
      setIsDragging(false)
    }
  }

  const handleDragEnter = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(true)
  }

  const handleDragOver = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (event) => {
    event.preventDefault()
    event.stopPropagation()

    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragging(false)

    const file = event.dataTransfer.files?.[0]
    handleFileUpload(file)
  }

  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0]
    handleFileUpload(file)
    event.target.value = ''
  }

  const openWidget = () => {
    setError('')

    if (!validateConfig()) return

    if (!window.cloudinary) {
      setError('Cloudinary 위젯이 아직 준비되지 않았습니다.')
      return
    }

    if (!widgetRef.current) {
      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          sources: ['local', 'url', 'camera'],
          multiple: false,
          maxFiles: 1,
          clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
          resourceType: 'image',
          showPoweredBy: false,
        },
        (widgetError, result) => {
          if (widgetError) {
            setError('이미지 업로드에 실패했습니다.')
            return
          }

          if (result?.event === 'success') {
            onChange(result.info.secure_url)
          }
        },
      )
    }

    widgetRef.current.open()
  }

  const handleRemove = () => {
    onChange('')
  }

  return (
    <div className="cloudinary-upload">
      <label className="cloudinary-upload-label">{label} *</label>

      <div
        className={`cloudinary-dropzone ${isDragging ? 'active' : ''} ${uploading ? 'uploading' : ''}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            fileInputRef.current?.click()
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="이미지 드래그 앤 드롭 또는 클릭하여 업로드"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="cloudinary-file-input"
          onChange={handleFileInputChange}
        />

        {uploading ? (
          <p className="cloudinary-dropzone-text">이미지 업로드 중...</p>
        ) : (
          <>
            <p className="cloudinary-dropzone-title">
              {value ? '새 이미지를 여기에 드래그하세요' : '이미지를 드래그 앤 드롭'}
            </p>
            <p className="cloudinary-dropzone-text">또는 클릭하여 파일 선택 (JPG, PNG, WEBP, GIF)</p>
          </>
        )}
      </div>

      <div className="cloudinary-upload-actions">
        <button
          type="button"
          className="admin-secondary-btn"
          onClick={openWidget}
          disabled={!ready || uploading}
        >
          Cloudinary 위젯으로 업로드
        </button>
        {value && (
          <button
            type="button"
            className="admin-secondary-btn"
            onClick={handleRemove}
            disabled={uploading}
          >
            이미지 제거
          </button>
        )}
      </div>

      {value && (
        <div className="cloudinary-preview-wrap">
          <img src={value} alt="상품 이미지 미리보기" className="product-preview" />
          <p className="cloudinary-preview-url">{value}</p>
        </div>
      )}

      {error && <p className="admin-form-message error">{error}</p>}
    </div>
  )
}

export default CloudinaryUpload
