package Data_base_interaction_modules;

public class ModelParameters
{
    private String modelPath;
    private double displacement;
    private double modelScale;
    private String environmentPath;

    public ModelParameters( String modelPath, double displacement, double modelScale, String environmentPath )
    {
        this.modelPath = modelPath;
        this.displacement = displacement;
        this.modelScale = modelScale;
        this.environmentPath = environmentPath;
    }

    public String getModelPath()
    {
        return this.modelPath;
    }

    public double getDisplacement()
    {
        return this.displacement;
    }

    public double getModelScale()
    {
        return this.modelScale;
    }

    public String getEnvironmentPath()
    {
        return this.environmentPath;
    }
}