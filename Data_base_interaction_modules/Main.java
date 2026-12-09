package Data_base_interaction_modules;

import java.io.IOException;

public class Main 
{
    public static void main( String[] args ) throws IOException
    {
        DecorItemRepository decorItemRepository = new DecorItemRepository();
        QueryService queryService = new QueryService( decorItemRepository );
        QueryController queryController = new QueryController( queryService );
        ServerManager serverManager = new ServerManager( queryController );

        serverManager.start();
    }
}