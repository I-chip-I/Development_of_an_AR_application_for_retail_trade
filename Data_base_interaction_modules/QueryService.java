package Data_base_interaction_modules;

import java.sql.SQLException;

public class QueryService
{
    private DecorItemRepository decorItemRepository;

    public QueryService( DecorItemRepository repository )
    {
        this.decorItemRepository = repository;
    }

    //Method to call findDecorItemData( article ) and return the search result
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