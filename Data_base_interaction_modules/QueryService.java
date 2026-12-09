package Data_base_interaction_modules;

import java.sql.SQLException;

public class QueryService
{
    private DecorItemRepository decorItemRepository;

    public QueryService( DecorItemRepository repository )
    {
        this.decorItemRepository = repository;
    }

    public ModelParameters getModelParameters( String article ) throws SQLException
    {
        ModelParameters modelParameters = decorItemRepository.findDecorItemData( article );
        
        if ( modelParameters == null )
        {
            return null;
        }
        
        return modelParameters;
    }
}