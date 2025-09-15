import Dev from '../models/programuotojas.js'

const handleErrors = (err) => {
    let errors = { vardas: '', tech: '', laisvas: '', location: '' }
    if (err.message.includes('user validation failed')) {
        Object.values(err.errors).forEach(({ properties }) => {
            errors[properties.path] = properties.message
        })
    }
    return errors
}

// GET pagal koordinates
export const prog_get = (req, res) => {
    const lng = parseFloat(req.query.lng)
    const lat = parseFloat(req.query.lat)

    Dev.aggregate([
        {
            $geoNear: {
                near: { type: 'Point', coordinates: [lng, lat] },
                distanceField: 'distance',
                spherical: true,
                maxDistance: 100000, // 100 km
            },
        },
    ])
        .then(devs => res.json(devs))
        .catch(error => res.status(500).json({ error: error.message }))
}

// POST – pridėti programuotoją
export const prog_post = async (req, res) => {
    const { vardas, tech, laisvas, location } = req.body 
    try {
        const dev = await Dev.create({ vardas, tech, laisvas, location })
        res.status(201).json(dev) // grąžinam visą objektą
    } catch(err) {
        const errors = handleErrors(err)
        res.status(400).json({ errors })
    }
}

// PUT – atnaujinti programuotoją
export const prog_put = async (req, res) => {
    try {
        const dev = await Dev.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        )
        if (!dev) return res.status(404).json({ message: 'Programuotojas nerastas' })
        res.json(dev)
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
}

// DELETE – ištrinti programuotoją
export const prog_delete = async (req, res) => {
    try {
        const dev = await Dev.findByIdAndDelete(req.params.id)
        if (!dev) return res.status(404).json({ message: 'Programuotojas nerastas' })
        res.json({ message: 'Programuotojas ištrintas', dev })
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
}
