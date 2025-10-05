// Initialize Swiper
// const Swiper = window.Swiper 
const swiper = new Swiper(".swiper", {
    direction: "horizontal",
    loop: false,
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
    allowTouchMove: true,
    on: {
        slideChange: () => {
            deselectAllText()
        },
    },
})

// State management
let selectedTextElement = null
let textCounter = 0
let isDragging = false
let isResizing = false
let dragStartX, dragStartY, initialLeft, initialTop
let resizeStartX, resizeStartY, initialWidth, initialHeight

// Store text elements for each slide
const slideTexts = {
    0: [],
    1: [],
    2: [],
}
// -------------------------------
// Initialize default text on each slide
// -------------------------------
function initializeDefaultTexts() {
    const slides = document.querySelectorAll(".image-container")

    slides.forEach((container, index) => {
        const overlay = container.querySelector(".text-overlay")

        // Skip if default text already exists
        if (overlay.querySelector(".text-element[data-default='true']")) return

        const defaultText = createTextElement(`Sample Text ${index + 1}`, index, { draggable: false, isDefault: true })
        defaultText.style.left = "50%"
        defaultText.style.top = "20%"
        defaultText.style.transform = "translateX(-50%)"

        overlay.appendChild(defaultText)
        slideTexts[index].push(defaultText)
    })
}

// -------------------------------
// Create a new text element
// -------------------------------
function createTextElement(text, slideIndex, options = { draggable: true, isDefault: false }) {
    const textElement = document.createElement("div")
    textElement.className = "text-element"
    textElement.contentEditable = options.draggable
    textElement.textContent = text
    textElement.dataset.slideIndex = slideIndex
    textElement.dataset.textId = textCounter++

    if (options.isDefault) textElement.dataset.default = "true"

    // Default styles
    textElement.style.fontSize = "24px"
    textElement.style.fontFamily = "Arial"
    textElement.style.color = "#ffffff"
    textElement.style.width = "150px"
    textElement.style.userSelect = options.draggable ? "text" : "none"
    textElement.style.cursor = options.draggable ? "move" : "default"

    if (options.draggable) {
        const resizeHandle = document.createElement("div")
        resizeHandle.className = "resize-handle"
        textElement.appendChild(resizeHandle)
        addTextEventListeners(textElement, resizeHandle)
    }

    return textElement
}

// -------------------------------
// Add drag & resize event listeners
// -------------------------------
function addTextEventListeners(textElement, resizeHandle) {
    // Select text on click
    textElement.addEventListener("click", (e) => {
        if (!isDragging && !isResizing && e.target === textElement) {
            selectText(textElement)
            e.stopPropagation()
        }
    })

    // Drag start
    textElement.addEventListener("mousedown", (e) => {
        if (e.target === resizeHandle) return

        isDragging = true
        textElement.classList.add("dragging")
        selectText(textElement)

        const parentRect = textElement.parentElement.getBoundingClientRect()
        const textRect = textElement.getBoundingClientRect()

        dragStartX = e.clientX
        dragStartY = e.clientY
        initialLeft = textRect.left - parentRect.left
        initialTop = textRect.top - parentRect.top

        e.preventDefault()
        e.stopPropagation()
    })

    // Resize start
    resizeHandle.addEventListener("mousedown", (e) => {
        isResizing = true
        textElement.classList.add("resizing")
        selectText(textElement)

        const textRect = textElement.getBoundingClientRect()

        resizeStartX = e.clientX
        resizeStartY = e.clientY
        initialWidth = textRect.width
        initialHeight = textRect.height

        e.preventDefault()
        e.stopPropagation()
    })
}

// -------------------------------
// Add Text button handler
// -------------------------------
document.getElementById("addTextBtn").addEventListener("click", () => {
    const currentSlideIndex = swiper.activeIndex
    const currentContainer = document.querySelector(`.image-container[data-slide="${currentSlideIndex}"]`)
    const overlay = currentContainer.querySelector(".text-overlay")

    // Prevent adding multiple new texts simultaneously
    if (overlay.querySelector('.text-element[data-temp="true"]')) return

    const newText = createTextElement("New Text", currentSlideIndex, { draggable: true })
    newText.dataset.temp = "true" // mark as temporary

    // Center the text in overlay
    const parentRect = overlay.getBoundingClientRect()
    newText.style.left = parentRect.width / 2 - 75 + "px" // half of width
    newText.style.top = parentRect.height / 2 - 12 + "px" // half of font size
    newText.style.transform = "none"

    overlay.appendChild(newText)
    slideTexts[currentSlideIndex].push(newText)

    selectText(newText)
    newText.focus()

    // Remove temp marker when editing is done
    newText.addEventListener('blur', () => {
        delete newText.dataset.temp
    })
})


document.addEventListener("mousemove", (e) => {
    if (isDragging && selectedTextElement) {
        const parentRect = selectedTextElement.parentElement.getBoundingClientRect()
        const textRect = selectedTextElement.getBoundingClientRect()

        const deltaX = e.clientX - dragStartX
        const deltaY = e.clientY - dragStartY

        let newLeft = initialLeft + deltaX
        let newTop = initialTop + deltaY

        // Boundary constraints in pixels
        newLeft = Math.max(0, Math.min(newLeft, parentRect.width - textRect.width))
        newTop = Math.max(0, Math.min(newTop, parentRect.height - textRect.height))

        selectedTextElement.style.left = newLeft + "px"
        selectedTextElement.style.top = newTop + "px"
        selectedTextElement.style.transform = "none"
    }

    if (isResizing && selectedTextElement) {
        const parentRect = selectedTextElement.parentElement.getBoundingClientRect()
        const currentLeft = Number.parseFloat(selectedTextElement.style.left) || 0

        const deltaX = e.clientX - resizeStartX

        let newWidth = initialWidth + deltaX

        // Minimum width
        newWidth = Math.max(80, newWidth)

        // Maximum width (constrain to parent boundary)
        const maxWidth = parentRect.width - currentLeft
        newWidth = Math.min(newWidth, maxWidth)

        selectedTextElement.style.width = newWidth + "px"
    }
})

document.addEventListener("mouseup", () => {
    if (isDragging) {
        isDragging = false
        if (selectedTextElement) {
            selectedTextElement.classList.remove("dragging")
        }
    }
    if (isResizing) {
        isResizing = false
        if (selectedTextElement) {
            selectedTextElement.classList.remove("resizing")
        }
    }
})

// Select text element
function selectText(textElement) {
    deselectAllText()

    selectedTextElement = textElement
    textElement.classList.add("selected")

    // Update properties panel
    const fontSize = Number.parseInt(textElement.style.fontSize)
    const fontFamily = textElement.style.fontFamily.replace(/['"]/g, "")
    const fontColor = rgbToHex(textElement.style.color)

    document.getElementById("fontSize").value = fontSize
    document.getElementById("fontFamily").value = fontFamily
    document.getElementById("fontColor").value = fontColor
}

// Deselect all text elements
function deselectAllText() {
    const allTexts = document.querySelectorAll(".text-element")
    allTexts.forEach((text) => text.classList.remove("selected"))
    selectedTextElement = null
}

// Convert RGB to Hex
function rgbToHex(rgb) {
    if (rgb.startsWith("#")) return rgb

    const result = rgb.match(/\d+/g)
    if (!result) return "#ffffff"

    const r = Number.parseInt(result[0])
    const g = Number.parseInt(result[1])
    const b = Number.parseInt(result[2])

    return (
        "#" +
        [r, g, b]
            .map((x) => {
                const hex = x.toString(16)
                return hex.length === 1 ? "0" + hex : hex
            })
            .join("")
    )
}

// Property change handlers
document.getElementById("fontFamily").addEventListener("change", (e) => {
    if (selectedTextElement) {
        selectedTextElement.style.fontFamily = e.target.value
    }
})

document.getElementById("fontSize").addEventListener("input", (e) => {
    if (selectedTextElement) {
        selectedTextElement.style.fontSize = e.target.value + "px"
    }
})

document.getElementById("fontColor").addEventListener("input", (e) => {
    if (selectedTextElement) {
        selectedTextElement.style.color = e.target.value
    }
})

// Add text button
document.getElementById("addTextBtn").addEventListener("click", () => {
    const currentSlideIndex = swiper.activeIndex
    const currentContainer = document.querySelector(`.image-container[data-slide="${currentSlideIndex}"]`)
    const overlay = currentContainer.querySelector(".text-overlay")

    // const newText = createTextElement("New Text", currentSlideIndex)
    newText.style.left = "50%"
    newText.style.top = "50%"
    newText.style.transform = "translate(-50%, -50%)"

    overlay.appendChild(newText)
    slideTexts[currentSlideIndex].push(newText)

    // Auto-select the new text
    selectText(newText)
})

// Click outside to deselect
document.addEventListener("click", (e) => {
    if (!e.target.closest(".text-element") && !e.target.closest(".properties-panel")) {
        deselectAllText()
    }
})

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeDefaultTexts)
} else {
    initializeDefaultTexts()
}
