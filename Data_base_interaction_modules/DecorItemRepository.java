package Data_base_interaction_modules;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class DecorItemRepository
{
    private static final String dataBase = "jdbc:sqlite:DB_for_decorative_items_retail.db";
    
    //Method to make connection between program and database, find the queried data and return it
    public ModelParameters findDecorItemData( String article ) throws SQLException
    {
        String SQLquery = "SELECT d_m.model, d_t.displacement, d_m.scale, d_m.environment FROM decor_item d_i " + 
                        " JOIN decor_model d_m ON d_m.decor_item_id = d_i.id " + 
                        " JOIN decor_type d_t ON d_t.id = d_i.decor_type_id " + 
                        " WHERE d_i.article_number = ?";
        
        //Make connection between program and database using the installed driver and create a template of the SQL query for the connected database
        try ( Connection dataBaseConnection = DriverManager.getConnection( dataBase ); PreparedStatement compiledSQLqueryTemplate = dataBaseConnection.prepareStatement( SQLquery ) ) 
        {
            //Bind the received article to the SQL query template parameter
            compiledSQLqueryTemplate.setString( 1, article );

            try ( ResultSet resultTableString = compiledSQLqueryTemplate.executeQuery() ) 
            {   
                if ( resultTableString.next() ) 
                {
                    return new ModelParameters( resultTableString.getString( "model" ), resultTableString.getDouble( "displacement" ), resultTableString.getDouble( "scale" ), resultTableString.getString( "environment" ) );
                }
            }
        }
        
        return null;
    }
}