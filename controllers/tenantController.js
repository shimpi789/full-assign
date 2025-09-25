import Tenant from "../models/Tenant.js";


export const upgradeTenant = async (req, res) => {
  try {
    const { slug } = req.params;
    const tenant = await Tenant.findOne({ slug });

    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    tenant.plan = "PRO";
    await tenant.save();

    res.json({ message: `Tenant "${tenant.name}" upgraded to PRO plan successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upgrade tenant" });
  }
};
