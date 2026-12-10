import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

export default function CanvasFlame(props) {
    const {
        backgroundFill,
        haloColor,
        intensity,
        useMouse,
        backgroundImage,
        centerImage,
        showCenter,
        preset,
        performanceMode,
        renderScale,
        idlePause,
        idleSeconds,
        textureOpacity,
        textureBlend,
        textureScale,
        width,
        height,
    } = props

    const { bgColor, halo, fireIntensity } = React.useMemo(() => {
        switch (preset) {
            case "Original Fire":
                return {
                    bgColor: "rgb(15, 5, 2)",
                    halo: "rgb(50, 2, 0)",
                    fireIntensity: 1,
                }
            case "White Flame":
                return {
                    bgColor: "#050508",
                    halo: "#3b4a6d",
                    fireIntensity: 1.3,
                }
            case "Blue Flame":
                return {
                    bgColor: "#020713",
                    halo: "#003366",
                    fireIntensity: 1.5,
                }
            case "Inferno Lava":
                return {
                    bgColor: "#1a0200",
                    halo: "#5a0600",
                    fireIntensity: 1.8,
                }
            case "Metallic Fire":
                return {
                    bgColor: "#0A0504",
                    halo: "#ff9d00",
                    fireIntensity: 2.0,
                }
            case "Molten Red Steel":
                return {
                    bgColor: "#150305",
                    halo: "#ff3300",
                    fireIntensity: 2.1,
                }
            case "Silver Chrome Fire":
                return {
                    bgColor: "#050509",
                    halo: "#8fb4ff",
                    fireIntensity: 1.6,
                }
            case "Neon-Fire Hybrid":
                return {
                    bgColor: "#050010",
                    halo: "#ff00ff",
                    fireIntensity: 2.0,
                }
            case "Ice-Metal Fire":
                return {
                    bgColor: "#020814",
                    halo: "#4ad9ff",
                    fireIntensity: 1.4,
                }
            case "Black Metal Fire":
                return {
                    bgColor: "#020203",
                    halo: "#ff5500",
                    fireIntensity: 1.8,
                }
            case "Custom":
            default:
                return {
                    bgColor: backgroundFill,
                    halo: haloColor,
                    fireIntensity: intensity,
                }
        }
    }, [preset, backgroundFill, haloColor, intensity])

    const canvasRef = React.useRef(null)

    React.useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const rand = (min, max) => Math.random() * (max - min) + min

        let cssW = 800
        let cssH = 600
        let dpr = Math.max(1, window.devicePixelRatio || 1)
        let rs = Math.min(1, Math.max(0.35, renderScale || 1))
        let raf = 0
        let running = true

        let lastMoveAt = performance.now()
        let lastFrameAt = performance.now()
        let fps = 60
        let fpsSmoothed = 60
        let autoQuality = "Balanced"
        let lastAutoShiftAt = 0

        const mouse = { x: 0, y: 0 }
        const fires = []
        const sparks = []
        const sparks2 = []

        let pattern = null
        let patternImg = null

        let centerImg = null
        let centerLoaded = false

        const setPatternTransform = (pat, scale) => {
            if (!pat || !pat.setTransform) return
            try {
                const m = new DOMMatrix()
                m.a = scale
                m.d = scale
                pat.setTransform(m)
            } catch (e) {}
        }

        const loadPattern = (url) => {
            pattern = null
            patternImg = null
            if (!url) return
            const img = new Image()
            img.crossOrigin = "anonymous"
            img.src = url
            img.onload = () => {
                patternImg = img
                const p = ctx.createPattern(img, "repeat")
                pattern = p
                setPatternTransform(
                    pattern,
                    1 / Math.max(0.25, textureScale || 1)
                )
            }
        }

        const loadCenter = (url) => {
            centerImg = null
            centerLoaded = false
            if (!url) return
            const img = new Image()
            img.crossOrigin = "anonymous"
            img.src = url
            img.onload = () => {
                centerImg = img
                centerLoaded = true
            }
        }

        const sizeCanvas = () => {
            const rect = canvas.getBoundingClientRect()
            cssW = rect.width || width || 800
            cssH = rect.height || height || 600

            rs = Math.min(1, Math.max(0.35, renderScale || 1))
            const internalW = Math.max(1, Math.floor(cssW * rs * dpr))
            const internalH = Math.max(1, Math.floor(cssH * rs * dpr))

            if (canvas.width !== internalW) canvas.width = internalW
            if (canvas.height !== internalH) canvas.height = internalH

            mouse.x = canvas.width * 0.5
            mouse.y = canvas.height * 0.5
        }

        function Flame(m, options) {
            this.cx = m.x
            this.cy = m.y
            this.x = rand(this.cx - 25, this.cx + 25)
            this.y = rand(this.cy - 5, this.cy + 5)
            this.lx = this.x
            this.ly = this.y
            this.vy = rand(1, 3)
            this.vx = rand(-1, 1)
            this.r = rand(30, 40)
            this.life = rand(2, 7)
            this.alive = true
            this.c = {
                h: Math.floor(rand(2, 40)),
                s: 100,
                l: rand(80, 100),
                a: 0,
                ta: rand(0.8, 0.9),
            }
            this.options = options
        }

        Flame.prototype.update = function () {
            this.lx = this.x
            this.ly = this.y
            this.y -= this.vy
            this.vy += 0.08
            this.x += this.vx
            if (this.x < this.cx) this.vx += 0.2
            else this.vx -= 0.2
            if (this.r > 0) this.r -= 0.3
            if (this.r <= 0) this.r = 0
            this.life -= 0.12
            if (this.life <= 0) {
                this.c.a -= 0.05
                if (this.c.a <= 0) this.alive = false
            } else if (this.c.a < this.c.ta) {
                this.c.a += 0.08
            }
        }

        Flame.prototype.draw = function (c) {
            const grd1 = c.createRadialGradient(
                this.x,
                this.y,
                this.r * 3,
                this.x,
                this.y,
                0
            )
            grd1.addColorStop(
                0.5,
                `hsla(${this.c.h}, ${this.c.s}%, ${this.c.l}%, ${this.c.a / 20})`
            )
            grd1.addColorStop(0, "transparent")

            const grd2 = c.createRadialGradient(
                this.x,
                this.y,
                this.r,
                this.x,
                this.y,
                0
            )
            grd2.addColorStop(
                0.5,
                `hsla(${this.c.h}, ${this.c.s}%, ${this.c.l}%, ${this.c.a})`
            )
            grd2.addColorStop(0, "transparent")

            const oldComp = c.globalCompositeOperation
            c.beginPath()
            c.arc(this.x, this.y, this.r * 3, 0, 2 * Math.PI)
            c.fillStyle = grd1
            c.fill()

            c.globalCompositeOperation = "overlay"
            c.beginPath()
            c.arc(this.x, this.y, this.r, 0, 2 * Math.PI)
            c.fillStyle = grd2
            c.fill()
            c.globalCompositeOperation = oldComp
        }

        function Spark(m, options) {
            this.cx = m.x
            this.cy = m.y
            this.x = rand(this.cx - 40, this.cx + 40)
            this.y = rand(this.cy, this.cy + 5)
            this.lx = this.x
            this.ly = this.y
            this.vy = rand(1, 3)
            this.vx = rand(-4, 4)
            this.r = rand(0, 1)
            this.life = rand(4, 8)
            this.alive = true
            this.c = {
                h: Math.floor(rand(2, 40)),
                s: 100,
                l: rand(40, 100),
                a: rand(0.8, 0.9),
            }
            this.options = options
        }

        Spark.prototype.update = function () {
            this.lx = this.x
            this.ly = this.y
            this.y -= this.vy
            this.x += this.vx
            if (this.x < this.cx) this.vx += 0.2
            else this.vx -= 0.2
            this.vy += 0.08
            this.life -= 0.1
            if (this.life <= 0) {
                this.c.a -= 0.05
                if (this.c.a <= 0) this.alive = false
            }
        }

        Spark.prototype.draw = function (c) {
            c.beginPath()
            c.moveTo(this.lx, this.ly)
            c.lineTo(this.x, this.y)
            c.strokeStyle = `hsla(${this.c.h}, ${this.c.s}%, ${this.c.l}%, ${this.c.a / 2})`
            c.lineWidth = this.r * 2
            c.lineCap = "round"
            c.stroke()
            c.closePath()

            c.beginPath()
            c.moveTo(this.lx, this.ly)
            c.lineTo(this.x, this.y)
            c.strokeStyle = `hsla(${this.c.h}, ${this.c.s}%, ${this.c.l}%, ${this.c.a})`
            c.lineWidth = this.r
            c.stroke()
            c.closePath()
        }

        const clearCanvas = (base) => {
            ctx.globalCompositeOperation = "source-over"
            ctx.globalAlpha = 1
            ctx.fillStyle = base || "rgba(15, 5, 2, 1)"
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            if (pattern) {
                const oldComp = ctx.globalCompositeOperation
                const oldA = ctx.globalAlpha
                ctx.globalCompositeOperation = textureBlend || "lighter"
                ctx.globalAlpha = Math.max(0, Math.min(1, textureOpacity || 0))
                ctx.fillStyle = pattern
                ctx.fillRect(0, 0, canvas.width, canvas.height)
                ctx.globalAlpha = oldA
                ctx.globalCompositeOperation = oldComp
            }
        }

        const drawHalo = (hc) => {
            const minDim = Math.min(canvas.width, canvas.height)
            const r = rand(minDim * 0.4, minDim * 0.6)

            ctx.globalCompositeOperation = "lighter"
            const grd = ctx.createRadialGradient(
                mouse.x,
                mouse.y,
                r,
                mouse.x,
                mouse.y,
                0
            )
            grd.addColorStop(0, "transparent")
            grd.addColorStop(1, hc || "rgb(50, 2, 0)")

            ctx.beginPath()
            ctx.arc(mouse.x, mouse.y, r, 0, 2 * Math.PI)
            ctx.fillStyle = grd
            ctx.fill()
            ctx.globalCompositeOperation = "source-over"
        }

        const drawCenter = () => {
            if (!showCenter) return
            if (!centerImg || !centerLoaded) return

            const baseSide = Math.min(canvas.width, canvas.height)
            const size = baseSide * 0.5
            const half = size / 2
            const cx = canvas.width / 2
            const cy = canvas.height / 2

            ctx.save()
            ctx.globalCompositeOperation = "source-over"
            ctx.imageSmoothingEnabled = true
            ctx.drawImage(centerImg, cx - half, cy - half, size, size)
            ctx.restore()
        }

        const getQuality = () => {
            if (performanceMode === "Auto") return autoQuality
            return performanceMode || "Balanced"
        }

        const updateAutoQuality = (now) => {
            if (performanceMode !== "Auto") return
            const since = now - lastAutoShiftAt
            if (since < 800) return
            if (fpsSmoothed < 42 && autoQuality !== "Low") {
                autoQuality = "Low"
                lastAutoShiftAt = now
            } else if (fpsSmoothed > 55 && autoQuality === "Low") {
                autoQuality = "Balanced"
                lastAutoShiftAt = now
            } else if (fpsSmoothed > 58 && autoQuality === "Balanced") {
                autoQuality = "High"
                lastAutoShiftAt = now
            } else if (fpsSmoothed < 50 && autoQuality === "High") {
                autoQuality = "Balanced"
                lastAutoShiftAt = now
            }
        }

        const step = (now) => {
            if (!running) return

            const dt = now - lastFrameAt
            lastFrameAt = now
            fps = dt > 0 ? 1000 / dt : 60
            fpsSmoothed = fpsSmoothed * 0.9 + fps * 0.1

            updateAutoQuality(now)

            const idleOn = !!idlePause
            const idleMs = Math.max(0, (idleSeconds || 2.5) * 1000)
            const isIdle = idleOn && now - lastMoveAt > idleMs

            const quality = getQuality()

            let density = Math.max(1, Math.round((fireIntensity || 1) * 1))
            let maxFlames = null
            let maxSparks = null

            if (quality === "High") {
                density = Math.max(1, Math.round((fireIntensity || 1) * 1.5))
                maxFlames = 600
                maxSparks = 320
            } else if (quality === "Low") {
                density = Math.max(1, Math.round((fireIntensity || 1) * 0.6))
                maxFlames = 250
                maxSparks = 140
            }

            if (!isIdle) {
                for (let i = 0; i < density; i++) {
                    if (!maxFlames || fires.length < maxFlames)
                        fires.push(new Flame(mouse, {}))
                    if (!maxSparks || sparks.length < maxSparks)
                        sparks.push(new Spark(mouse, {}))
                    if (!maxSparks || sparks2.length < maxSparks)
                        sparks2.push(new Spark(mouse, {}))
                }

                for (let i = fires.length - 1; i >= 0; i--) {
                    if (fires[i].alive) fires[i].update()
                    else fires.splice(i, 1)
                }

                for (let i = sparks.length - 1; i >= 0; i--) {
                    if (sparks[i].alive) sparks[i].update()
                    else sparks.splice(i, 1)
                }

                for (let i = sparks2.length - 1; i >= 0; i--) {
                    if (sparks2[i].alive) sparks2[i].update()
                    else sparks2.splice(i, 1)
                }
            }

            clearCanvas(bgColor)
            drawHalo(halo)
            drawCenter()

            ctx.globalCompositeOperation = "overlay"
            for (let i = fires.length - 1; i >= 0; i--) fires[i].draw(ctx)

            ctx.globalCompositeOperation = "soft-light"
            for (let i = sparks.length - 1; i >= 0; i--)
                if (i % 2 === 0) sparks[i].draw(ctx)

            ctx.globalCompositeOperation = "color-dodge"
            for (let i = sparks2.length - 1; i >= 0; i--) sparks2[i].draw(ctx)

            ctx.globalCompositeOperation = "source-over"

            raf = requestAnimationFrame(step)
        }

        const onMove = (e) => {
            if (!useMouse) return
            lastMoveAt = performance.now()
            const rect = canvas.getBoundingClientRect()
            const mx = (e.clientX - rect.left) * rs * dpr
            const my = (e.clientY - rect.top) * rs * dpr
            mouse.x = mx
            mouse.y = my
        }

        const onTouchMove = (e) => {
            if (!useMouse) return
            if (!e.touches || !e.touches[0]) return
            lastMoveAt = performance.now()
            const rect = canvas.getBoundingClientRect()
            const mx = (e.touches[0].clientX - rect.left) * rs * dpr
            const my = (e.touches[0].clientY - rect.top) * rs * dpr
            mouse.x = mx
            mouse.y = my
        }

        const onResize = () => {
            dpr = Math.max(1, window.devicePixelRatio || 1)
            sizeCanvas()
            if (pattern)
                setPatternTransform(
                    pattern,
                    1 / Math.max(0.25, textureScale || 1)
                )
        }

        loadPattern(backgroundImage)
        loadCenter(centerImage)
        sizeCanvas()

        if (useMouse) {
            canvas.addEventListener("mousemove", onMove, { passive: true })
            canvas.addEventListener("touchmove", onTouchMove, { passive: true })
        }

        window.addEventListener("resize", onResize)

        raf = requestAnimationFrame(step)

        return () => {
            running = false
            cancelAnimationFrame(raf)
            window.removeEventListener("resize", onResize)
            canvas.removeEventListener("mousemove", onMove)
            canvas.removeEventListener("touchmove", onTouchMove)
        }
    }, [
        bgColor,
        halo,
        fireIntensity,
        useMouse,
        backgroundImage,
        centerImage,
        showCenter,
        preset,
        performanceMode,
        renderScale,
        idlePause,
        idleSeconds,
        textureOpacity,
        textureBlend,
        textureScale,
        width,
        height,
    ])

    return (
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <canvas
                ref={canvasRef}
                style={{ width: "100%", height: "100%", display: "block" }}
            />
        </div>
    )
}

CanvasFlame.defaultProps = {
    width: 800,
    height: 600,
    preset: "Original Fire",
    backgroundFill: "rgb(15, 5, 2)",
    haloColor: "rgb(50, 2, 0)",
    intensity: 1,
    useMouse: true,
    backgroundImage: "",
    textureOpacity: 0.35,
    textureBlend: "lighter",
    textureScale: 1,
    showCenter: false,
    centerImage: "",
    performanceMode: "Balanced",
    renderScale: 1,
    idlePause: true,
    idleSeconds: 2.5,
}

addPropertyControls(CanvasFlame, {
    preset: {
        type: ControlType.Enum,
        title: "Preset",
        options: [
            "Original Fire",
            "White Flame",
            "Blue Flame",
            "Inferno Lava",
            "Metallic Fire",
            "Molten Red Steel",
            "Silver Chrome Fire",
            "Neon-Fire Hybrid",
            "Ice-Metal Fire",
            "Black Metal Fire",
            "Custom",
        ],
        defaultValue: "Original Fire",
    },
    performanceMode: {
        type: ControlType.Enum,
        title: "Performance",
        options: ["Auto", "Low", "Balanced", "High"],
        optionTitles: ["Auto (Smart)", "Low (Fast)", "Balanced", "High Detail"],
        defaultValue: "Balanced",
    },
    renderScale: {
        type: ControlType.Number,
        title: "Render Scale",
        min: 0.35,
        max: 1,
        step: 0.05,
        defaultValue: 1,
    },
    idlePause: {
        type: ControlType.Boolean,
        title: "Idle Pause",
        defaultValue: true,
    },
    idleSeconds: {
        type: ControlType.Number,
        title: "Idle After",
        min: 0.5,
        max: 10,
        step: 0.5,
        defaultValue: 2.5,
        hidden: (p) => !p.idlePause,
    },
    useMouse: {
        type: ControlType.Boolean,
        title: "Follow Mouse",
        defaultValue: true,
    },
    backgroundImage: {
        type: ControlType.Image,
        title: "Texture",
    },
    textureOpacity: {
        type: ControlType.Number,
        title: "Tex Opacity",
        min: 0,
        max: 1,
        step: 0.05,
        defaultValue: 0.35,
        hidden: (p) => !p.backgroundImage,
    },
    textureBlend: {
        type: ControlType.Enum,
        title: "Tex Blend",
        options: ["lighter", "screen", "overlay", "soft-light", "source-over"],
        optionTitles: ["Lighter", "Screen", "Overlay", "Soft Light", "Normal"],
        defaultValue: "lighter",
        hidden: (p) => !p.backgroundImage,
    },
    textureScale: {
        type: ControlType.Number,
        title: "Tex Scale",
        min: 0.25,
        max: 4,
        step: 0.05,
        defaultValue: 1,
        hidden: (p) => !p.backgroundImage,
    },
    showCenter: {
        type: ControlType.Boolean,
        title: "Center Image",
        defaultValue: false,
    },
    centerImage: {
        type: ControlType.Image,
        title: "Image",
        hidden: (p) => !p.showCenter,
    },
    backgroundFill: {
        type: ControlType.Color,
        title: "Base Fill",
        defaultValue: "rgb(15, 5, 2)",
        hidden: (p) => p.preset !== "Custom",
    },
    haloColor: {
        type: ControlType.Color,
        title: "Halo",
        defaultValue: "rgb(50, 2, 0)",
        hidden: (p) => p.preset !== "Custom",
    },
    intensity: {
        type: ControlType.Number,
        title: "Intensity",
        min: 0.5,
        max: 3,
        step: 0.5,
        defaultValue: 1,
        hidden: (p) => p.preset !== "Custom",
    },
})
