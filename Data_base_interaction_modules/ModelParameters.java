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

    //Method to return the model path value
    public String getModelPath()
    {
        return this.modelPath;
    }

    //Method to return the displacement value
    public double getDisplacement()
    {
        return this.displacement;
    }

    //Method to return the model scale value
    public double getModelScale()
    {
        return this.modelScale;
    }

    //Method to return the environment path value
    public String getEnvironmentPath()
    {
        return this.environmentPath;
    }
}