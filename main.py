"""OSTEM physics calculations.

The functions here are kept small so a student can read them and check the
physics. The browser interface calls these functions through PyScript.
"""
import math
import random

LAST_EXPERIMENT = None

def number(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return float(default)

def projectile(speed, angle_deg):
    """Return flight time, horizontal range and maximum height (level ground)."""
    speed = max(0.0, number(speed))
    angle = max(0.0, min(90.0, number(angle_deg)))
    g = 9.8
    rad = math.radians(angle)
    vx = speed * math.cos(rad)
    vy = speed * math.sin(rad)
    flight = (2 * vy / g) if g else 0
    reach = vx * flight
    height = (vy * vy) / (2 * g)
    return {"time": flight, "range": reach, "height": height, "vx": vx, "vy": vy}

def newton(mass, force):
    mass = max(0.0001, number(mass, 1))
    force = number(force)
    return {"acceleration": force / mass, "force": force, "mass": mass}

def refraction(n1, n2, angle_deg):
    n1 = max(0.0001, number(n1, 1))
    n2 = max(0.0001, number(n2, 1.5))
    angle = max(0.0, min(90.0, number(angle_deg)))
    value = n1 * math.sin(math.radians(angle)) / n2
    if abs(value) > 1:
        return {"tir": True, "angle": None, "ratio": value}
    return {"tir": False, "angle": math.degrees(math.asin(value)), "ratio": value}

def wave(speed, frequency):
    speed = max(0.0, number(speed))
    frequency = max(0.0001, number(frequency, 1))
    return {"wavelength": speed / frequency, "speed": speed, "frequency": frequency}

def circuit(voltage, resistance):
    voltage = number(voltage)
    resistance = max(0.0001, number(resistance, 1))
    return {"current": voltage / resistance, "voltage": voltage, "resistance": resistance}

def run_experiment(kind, values):
    """Run one experiment and return values plus a short explanation."""
    if kind == "projectile":
        r = projectile(values["speed"], values["angle"])
        r["explanation"] = "The horizontal and vertical parts of the launch velocity act independently. Gravity changes the vertical motion while the horizontal velocity stays constant (when air resistance is ignored)."
        r["reflection"] = "How did changing the launch angle affect the time in the air and the horizontal range? Was your prediction close?"
    elif kind == "newton":
        r = newton(values["mass"], values["force"])
        r["explanation"] = "Newton's second law states that the resultant force equals mass multiplied by acceleration. For the same force, a larger mass has a smaller acceleration."
        r["reflection"] = "If you doubled the mass but kept the net force unchanged, what would happen to the acceleration? Explain using F = ma."
    elif kind == "refraction":
        r = refraction(values["n1"], values["n2"], values["angle"])
        r["explanation"] = ("The ray undergoes total internal reflection for these values." if r["tir"] else "Snell's law relates the refractive indices and the angles: n₁ sin θ₁ = n₂ sin θ₂. Light bends because its speed changes at the boundary.")
        r["reflection"] = "Did the ray bend towards or away from the normal? How does the refractive index help explain this?"
    elif kind == "waves":
        r = wave(values["speed"], values["frequency"])
        r["explanation"] = "Wave speed equals frequency multiplied by wavelength. If the wave speed stays constant, increasing frequency makes wavelength smaller."
        r["reflection"] = "What happened to wavelength when you changed frequency while keeping wave speed fixed?"
    else:
        r = circuit(values["voltage"], values["resistance"])
        r["explanation"] = "Ohm's law states that current is potential difference divided by resistance. At fixed voltage, greater resistance means smaller current."
        r["reflection"] = "What happens to current if resistance is doubled while voltage stays the same?"
    global LAST_EXPERIMENT
    LAST_EXPERIMENT = {"kind": kind, "values": values.copy(), "results": r}
    return r

QUESTIONS = [
    {"q":"A 2 kg object accelerates at 3 m/s². What is the resultant force?", "opts":["5 N","6 N","1.5 N","9 N"], "answer":1, "why":"Use F = ma = 2 × 3 = 6 N."},
    {"q":"A 12 V battery is connected to a 4 Ω resistor. What current flows?", "opts":["3 A","8 A","16 A","48 A"], "answer":0, "why":"Ohm's law gives I = V/R = 12/4 = 3 A."},
    {"q":"A wave travels at 20 m/s and has frequency 5 Hz. Find its wavelength.", "opts":["100 m","25 m","4 m","0.25 m"], "answer":2, "why":"Use v = fλ, so λ = v/f = 20/5 = 4 m."},
    {"q":"What is the kinetic energy of a 2 kg object moving at 4 m/s?", "opts":["8 J","16 J","32 J","4 J"], "answer":1, "why":"KE = ½mv² = ½ × 2 × 4² = 16 J."},
    {"q":"When light travels from air into glass, it usually bends...", "opts":["Away from the normal","Towards the normal","Along the surface","Back into air"], "answer":1, "why":"Glass has a higher refractive index than air, so the ray bends towards the normal."}
]
CURRENT_QUESTION = None

def new_question():
    global CURRENT_QUESTION
    CURRENT_QUESTION = random.choice(QUESTIONS).copy()
    return CURRENT_QUESTION
