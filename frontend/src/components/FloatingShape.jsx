import { motion } from "framer-motion"

const FloatingShape = ({
  color,
  size,
  top,
  left,
  right,
  bottom,
  pathX,
  pathY,
  duration = 30,
  delay = 0
}) => {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-3xl ${color} ${size}`}
      style={{ top, left, right, bottom }}
      animate={{
        x: pathX,
        y: pathY,
        scale: [1, 1.05, 0.98, 1]
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  )
}

export default FloatingShape
