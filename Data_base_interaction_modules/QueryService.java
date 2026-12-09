package Data_base_interaction_modules;

public class QueryService
{
    private DecorItemRepository decorItemRepository;

    public QueryService( DecorItemRepository repository )
    {
        this.decorItemRepository = repository;
    }

    public ModelParameters getModelParameters( String itemId )
    {
        ModelParameters modelParameters = decorItemRepository.findDecorItemData( itemId );
        
        if ( modelParameters == null )
        {
            return null;
        }
        
        return modelParameters;
    }
}